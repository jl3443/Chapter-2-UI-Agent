"use client"

import { useState, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram, type WfNode, type WfEdge, type WfZone } from "../workflow-diagram"
import {
  Bot,
  Key,
  UserCheck,
  Filter,
  Split,
  MousePointerClick,
  Server,
  FileText,
  XCircle,
} from "lucide-react"

/* ── Detail card data ─────────────────────────────── */

interface DetailCard {
  title: string
  content?: string
  points: string[]
}

const DETAIL_CARDS: Record<string, DetailCard> = {
  creds: {
    title: "Credential Management",
    points: [
      "NEVER hardcode passwords",
      "Use: 1Password / HashiCorp Vault",
      "JIT tokens: 24-72h rotation",
      "1Password + Browserbase partnership (Oct 2025)",
      "Credential isolation from LLM",
    ],
  },
  rbac: {
    title: "Role-Based Access Control",
    content: "Static permission mapping: 'Invoice Clerk can approve up to $10K'. Simple, auditable, predictable.",
    points: [
      "Who: Role determines access",
      "Coarse-grained permissions",
      "Easy to audit",
    ],
  },
  abac: {
    title: "Attribute-Based Access Control",
    content: "Dynamic, contextual conditions on top of RBAC.",
    points: [
      "When: Business hours only",
      "Where: Corporate IP range",
      "What: Amount thresholds",
      "Which: Assigned vendors only",
    ],
  },
  sod: {
    title: "Segregation of Duties",
    content: "The agent that CREATES must NOT APPROVE. Same-agent create+approve = zero-control fraud risk.",
    points: [
      "Creator \u2260 Approver",
      "Reviewer \u2260 Publisher",
      "Prevents single-agent fraud",
    ],
  },
  backend: {
    title: "Backend Enforcement",
    content: "Hiding a button in the UI is NOT security. The backend API must independently enforce all access controls. If the agent bypasses UI and calls API directly, same rules must apply.",
    points: [
      "API validates independently",
      "UI hiding \u2260 security",
      "#1 enterprise deployment mistake",
    ],
  },
  audit: {
    title: "Immutable Audit Log",
    content: "Every agent action must be recorded with full context.",
    points: [
      "Who: Agent identity + role",
      "What: Action performed",
      "When: Timestamp (UTC)",
      "Evidence: Screenshots attached",
    ],
  },
}

/* ── RBAC vs ABAC comparison table (default view) ── */

function ComparisonTable() {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-foreground">RBAC vs ABAC Comparison</h3>
      <div className="overflow-hidden rounded-md border border-border text-[10px]">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">Aspect</th>
              <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">RBAC</th>
              <th className="px-2 py-1.5 text-left font-medium text-muted-foreground">ABAC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-2 py-1.5 font-medium text-foreground">Granularity</td>
              <td className="px-2 py-1.5 text-muted-foreground">Coarse (role-level)</td>
              <td className="px-2 py-1.5 text-muted-foreground">Fine (attribute-level)</td>
            </tr>
            <tr>
              <td className="px-2 py-1.5 font-medium text-foreground">Context-aware</td>
              <td className="px-2 py-1.5 text-muted-foreground">No</td>
              <td className="px-2 py-1.5 text-muted-foreground">Yes (time, IP, amount)</td>
            </tr>
            <tr>
              <td className="px-2 py-1.5 font-medium text-foreground">Complexity</td>
              <td className="px-2 py-1.5 text-muted-foreground">Low</td>
              <td className="px-2 py-1.5 text-muted-foreground">Medium-High</td>
            </tr>
            <tr>
              <td className="px-2 py-1.5 font-medium text-foreground">Example</td>
              <td className="px-2 py-1.5 text-muted-foreground">&ldquo;Clerk can approve&rdquo;</td>
              <td className="px-2 py-1.5 text-muted-foreground">&ldquo;Clerk + &lt;$10K + biz hrs&rdquo;</td>
            </tr>
            <tr>
              <td className="px-2 py-1.5 font-medium text-foreground">Best for</td>
              <td className="px-2 py-1.5 text-muted-foreground">Simple orgs</td>
              <td className="px-2 py-1.5 text-muted-foreground">Enterprise compliance</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-[9px] text-muted-foreground/70 font-mono">
        Click any node on the left to see details
      </p>
    </div>
  )
}

/* ── Workflow data ─────────────────────────────────── */

const NODE_IDS = ["request", "creds", "rbac", "abac", "sod", "execute", "backend", "audit", "deny"]

const NODES: WfNode[] = [
  { id: "request", shape: "circle", x: 5, y: 50, category: "io", label: "Agent Request", icon: <Bot className="h-3 w-3" /> },
  { id: "creds", shape: "rect", x: 20, y: 30, category: "memory", label: "Credential Manager", sub: "Vault / JIT Tokens", icon: <Key className="h-3 w-3" /> },
  { id: "rbac", shape: "diamond", x: 38, y: 30, category: "decision", label: "RBAC Check", sub: "Role-Based", icon: <UserCheck className="h-3 w-3" /> },
  { id: "abac", shape: "diamond", x: 38, y: 70, category: "decision", label: "ABAC Check", sub: "Attribute-Based", icon: <Filter className="h-3 w-3" /> },
  { id: "sod", shape: "rect", x: 56, y: 50, category: "data", label: "SoD Enforcement", sub: "Segregation of Duties", icon: <Split className="h-3 w-3" /> },
  { id: "execute", shape: "rect", x: 72, y: 35, category: "tool", label: "Action Execution", sub: "UI Interaction", icon: <MousePointerClick className="h-3 w-3" /> },
  { id: "backend", shape: "rect", x: 72, y: 65, category: "reasoning", label: "Backend Enforce", sub: "API-Level Check", icon: <Server className="h-3 w-3" /> },
  { id: "audit", shape: "rect", x: 90, y: 50, category: "memory", label: "Audit Log", sub: "Immutable Record", icon: <FileText className="h-3 w-3" /> },
  { id: "deny", shape: "rect", x: 56, y: 15, category: "data", label: "Deny", sub: "Insufficient Access", icon: <XCircle className="h-3 w-3" /> },
]

const EDGES: WfEdge[] = [
  { from: "request", to: "creds", route: "h-first" },
  { from: "creds", to: "rbac", route: "h-first" },
  { from: "rbac", to: "abac", route: "v-first", label: "Pass" },
  { from: "rbac", to: "deny", route: "h-first", label: "Fail", dashed: true },
  { from: "abac", to: "sod", route: "h-first", label: "Pass" },
  { from: "abac", to: "deny", route: "v-first", label: "Fail", dashed: true },
  { from: "sod", to: "execute", route: "h-first" },
  { from: "execute", to: "backend", route: "h-first" },
  { from: "backend", to: "audit", route: "h-first" },
]

const ZONES: WfZone[] = [
  { label: "Frontend (UI Agent Layer)", x: 2, y: 8, w: 65, h: 84, color: "#8b7ec8" },
  { label: "Backend (True Enforcement)", x: 65, y: 8, w: 33, h: 84, color: "#e06060" },
]

/* ── Component ────────────────────────────────────── */

export function SecurityAccessSlide() {
  const [activeNode, setActiveNode] = useState<string | null>(null)
  const [cycleIdx, setCycleIdx] = useState(0)

  // Auto-cycle through nodes every 2s when no manual selection
  const [manualSelect, setManualSelect] = useState(false)

  useEffect(() => {
    if (manualSelect) return
    const cyclable = NODE_IDS.filter((id) => id !== "deny")
    const interval = setInterval(() => {
      setCycleIdx((prev) => {
        const next = (prev + 1) % cyclable.length
        setActiveNode(cyclable[next])
        return next
      })
    }, 2000)
    // Set initial
    setActiveNode(cyclable[0])
    return () => clearInterval(interval)
  }, [manualSelect])

  const handleNodeClick = useCallback((id: string) => {
    setManualSelect(true)
    setActiveNode(id)
    // Resume auto-cycle after 6s of inactivity
    setTimeout(() => setManualSelect(false), 6000)
  }, [])

  const detail = activeNode ? DETAIL_CARDS[activeNode] : null

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 font-mono text-xs font-bold text-primary">
            07
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground leading-tight">
              Security &amp; Access Control
            </h2>
            <p className="text-[10px] text-muted-foreground font-mono">
              Trust, but enforce at the backend
            </p>
          </div>
        </div>
        <span className="rounded-full border border-red-400/40 bg-red-50 px-2.5 py-0.5 text-[9px] font-medium text-red-600 dark:bg-red-950/30 dark:text-red-400">
          Backend enforcement is the REAL security layer
        </span>
      </div>

      {/* Main content */}
      <div className="flex flex-1 gap-3 px-5 pb-4 min-h-0">
        {/* Left Panel - Workflow Diagram (60%) */}
        <div className="w-[60%] rounded-lg border border-border bg-card/30 p-2">
          <WorkflowDiagram
            nodes={NODES}
            edges={EDGES}
            zones={ZONES}
            activeNodeId={activeNode}
            onNodeClick={handleNodeClick}
            compact
          />
        </div>

        {/* Right Panel - Detail cards (40%) */}
        <div className="flex w-[40%] flex-col gap-2">
          {detail ? (
            <div
              key={activeNode}
              className={cn(
                "flex flex-col rounded-lg border border-border bg-card/50 p-3",
                "animate-detail-in",
              )}
            >
              <h3 className="text-xs font-semibold text-foreground mb-1">
                {detail.title}
              </h3>
              {detail.content && (
                <p className="text-[10px] text-muted-foreground leading-relaxed mb-2">
                  {detail.content}
                </p>
              )}
              <ul className="space-y-1">
                {detail.points.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-1.5 text-[10px] text-muted-foreground"
                  >
                    <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-primary/60" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              {/* Highlight bar for backend node */}
              {activeNode === "backend" && (
                <div className="mt-2 rounded-md border border-red-400/30 bg-red-50/50 px-2 py-1.5 dark:bg-red-950/20">
                  <p className="text-[9px] font-medium text-red-600 dark:text-red-400">
                    If the agent bypasses UI and calls the API directly, the same rules MUST apply.
                  </p>
                </div>
              )}

              {/* Highlight bar for deny node */}
              {activeNode === "deny" && (
                <div className="mt-2 rounded-md border border-amber-400/30 bg-amber-50/50 px-2 py-1.5 dark:bg-amber-950/20">
                  <p className="text-[9px] font-medium text-amber-600 dark:text-amber-400">
                    Denied requests are logged for security review and anomaly detection.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <ComparisonTable />
          )}

          {/* Always show comparison table below if a node is selected */}
          {detail && <ComparisonTable />}
        </div>
      </div>

      {/* Inline animation styles */}
      <style jsx>{`
        @keyframes detailIn {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-detail-in {
          animation: detailIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
