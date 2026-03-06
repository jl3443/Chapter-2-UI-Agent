"use client"

import { useState, useCallback } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "../workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "../workflow-diagram"
import {
  Eye,
  CheckCircle,
  Shield,
  PenTool,
  Camera,
  AlertTriangle,
  RefreshCw,
  Play,
  RotateCcw,
} from "lucide-react"

/* ── Nodes ────────────────────────────────────────── */

const nodes: WfNode[] = [
  {
    id: "read",
    shape: "rect",
    x: 8,
    y: 35,
    category: "reasoning",
    label: "Read",
    sub: "Extract Values",
    icon: <Eye className="h-3 w-3" />,
    sampleOutput: "Invoice #4521: $12,450.00",
  },
  {
    id: "verify",
    shape: "rect",
    x: 25,
    y: 35,
    category: "reasoning",
    label: "Verify Context",
    sub: "Right Page/Account?",
    icon: <CheckCircle className="h-3 w-3" />,
    sampleOutput: "Vendor: Acme Corp \u2713 PO: Match \u2713",
  },
  {
    id: "gate",
    shape: "diamond",
    x: 43,
    y: 35,
    category: "decision",
    label: "Confidence",
    sub: "\u226595%?",
    icon: <Shield className="h-3 w-3" />,
    sampleOutput: "Confidence: 98.2% \u2192 PASS",
  },
  {
    id: "write",
    shape: "rect",
    x: 62,
    y: 22,
    category: "tool",
    label: "Write",
    sub: "Submit/Approve",
    icon: <PenTool className="h-3 w-3" />,
    sampleOutput: "Action: click #approve-btn",
  },
  {
    id: "verify2",
    shape: "rect",
    x: 78,
    y: 22,
    category: "reasoning",
    label: "Verify Result",
    sub: "Success?",
    icon: <CheckCircle className="h-3 w-3" />,
    sampleOutput: "Toast: \u2018Invoice approved\u2019 \u2713",
  },
  {
    id: "evidence",
    shape: "rect",
    x: 93,
    y: 22,
    category: "memory",
    label: "Evidence",
    sub: "Screenshot+Log",
    icon: <Camera className="h-3 w-3" />,
  },
  {
    id: "abort",
    shape: "rect",
    x: 62,
    y: 60,
    category: "data",
    label: "Abort",
    sub: "Human Escalation",
    icon: <AlertTriangle className="h-3 w-3" />,
    sampleOutput: "Escalated: Low confidence (72%)",
  },
  {
    id: "retry",
    shape: "rect",
    x: 78,
    y: 60,
    category: "data",
    label: "Retry",
    sub: "Re-read State",
    icon: <RefreshCw className="h-3 w-3" />,
  },
]

/* ── Edges ────────────────────────────────────────── */

const edges: WfEdge[] = [
  { from: "read", to: "verify", route: "h-first", animated: true },
  { from: "verify", to: "gate", route: "h-first", animated: true },
  { from: "gate", to: "write", route: "h-first", label: "\u226595%", animated: true },
  { from: "gate", to: "abort", route: "v-first", label: "<95%", dashed: true },
  { from: "write", to: "verify2", route: "h-first", animated: true },
  { from: "verify2", to: "evidence", route: "h-first", animated: true },
  { from: "verify2", to: "retry", route: "v-first", label: "Failed", dashed: true },
  { from: "retry", to: "read", route: "v-first", dashed: true },
]

/* ── Zones ────────────────────────────────────────── */

const zones: WfZone[] = [
  { label: "READ PHASE", x: 2, y: 15, w: 20, h: 40, color: "#5bb98c" },
  { label: "VERIFY PHASE", x: 18, y: 15, w: 20, h: 40, color: "#4fb8d6" },
  { label: "CONFIDENCE GATE", x: 36, y: 10, w: 16, h: 70, color: "#e06060" },
  { label: "WRITE PHASE", x: 55, y: 5, w: 43, h: 35, color: "#8b7ec8" },
]

/* ── Active chain ─────────────────────────────────── */

const activeChain = ["read", "verify", "gate", "write", "verify2", "evidence"]

/* ── Detail content ───────────────────────────────── */

interface Detail {
  title: string
  content: string
}

const details: Record<string, Detail> = {
  read: {
    title: "Read Before Acting",
    content:
      "Never assume what\u2019s on screen. Read DOM values directly. DOM values > screenshot OCR > LLM memory. Extract all relevant fields before making decisions.",
  },
  verify: {
    title: "Verify Context",
    content:
      "Is this the right page? Right account? Right environment (prod vs staging)? Check URL, page title, account identifiers. One wrong-account write can be catastrophic.",
  },
  gate: {
    title: "Confidence Gate",
    content:
      "Set a hard threshold (95%). If the agent isn\u2019t confident, STOP and escalate. Better false-negative than wrong write. Twin achieves 150+ tasks/run with strict gating.",
  },
  write: {
    title: "Minimal Write",
    content:
      "One field, one button. Never batch multiple writes without intermediate verification. The smallest possible mutation.",
  },
  verify2: {
    title: "Verify After Write",
    content:
      "Check for: success toast, updated values, confirmation page, error messages. If verification fails \u2192 abort + escalate.",
  },
  evidence: {
    title: "Audit Trail",
    content:
      "Screenshot before write. Screenshot after write. Full action log with timestamps. Required for SOX/GDPR compliance.",
  },
}

/* ── Confidence Meter ─────────────────────────────── */

function ConfidenceMeter({ value, threshold }: { value: number; threshold: number }) {
  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
        <span>0%</span>
        <span className="font-semibold text-foreground">{value}%</span>
        <span>100%</span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-muted/60 overflow-hidden">
        {/* Fill */}
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${value}%`,
            background:
              value >= threshold
                ? "linear-gradient(90deg, #5bb98c, #4fb8d6)"
                : "linear-gradient(90deg, #e06060, #d4915c)",
          }}
        />
        {/* Threshold line */}
        <div
          className="absolute top-0 h-full w-0.5 bg-foreground/70"
          style={{ left: `${threshold}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground">
        <span />
        <span style={{ marginRight: `${100 - threshold - 2}%` }}>
          {threshold}% threshold
        </span>
      </div>
    </div>
  )
}

/* ── Component ────────────────────────────────────── */

export function ReadVerifyWriteSlide() {
  const [activeStep, setActiveStep] = useState(-1)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  const currentNodeId =
    activeStep >= 0 && activeStep < activeChain.length ? activeChain[activeStep] : null

  const displayNodeId = currentNodeId ?? selectedNode

  const handleRun = useCallback(() => {
    setSelectedNode(null)
    setActiveStep((prev) => {
      if (prev >= activeChain.length - 1) return -1
      return prev + 1
    })
  }, [])

  const handleReset = useCallback(() => {
    setActiveStep(-1)
    setSelectedNode(null)
  }, [])

  const handleNodeClick = useCallback(
    (id: string) => {
      if (activeStep >= 0) return
      setSelectedNode((prev) => (prev === id ? null : id))
    },
    [activeStep],
  )

  const detail = displayNodeId ? details[displayNodeId] : null
  const currentNode = displayNodeId
    ? nodes.find((n) => n.id === displayNodeId)
    : null

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted font-mono text-[10px] font-bold text-muted-foreground">
            03
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-tight">
              Read &rarr; Verify &rarr; Write
            </h2>
            <p className="text-[10px] text-muted-foreground">
              The safety pattern for enterprise UI automation
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {activeStep >= 0 && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[10px] font-medium text-muted-foreground hover:bg-muted/60 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
          <button
            onClick={handleRun}
            className={cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors",
              activeStep >= activeChain.length - 1
                ? "border border-border bg-card text-muted-foreground hover:bg-muted/60"
                : "bg-foreground text-background hover:bg-foreground/90",
            )}
          >
            <Play className="h-3 w-3" />
            {activeStep >= activeChain.length - 1 ? "Restart" : "Run Flow"}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left: Diagram (60%) */}
        <div className="w-[60%] border-r border-border p-3">
          <WorkflowDiagram
            nodes={nodes}
            edges={edges}
            zones={zones}
            activeChain={activeChain}
            activeStep={activeStep}
            activeNodeId={displayNodeId}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Right: Detail panel (40%) */}
        <div className="w-[40%] overflow-y-auto p-4">
          {detail && currentNode ? (
            <div className="space-y-3">
              {/* Node title */}
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  {currentNode.icon}
                </div>
                <h3 className="text-xs font-semibold text-foreground">
                  {detail.title}
                </h3>
              </div>

              {/* Content */}
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {detail.content}
              </p>

              {/* Sample output */}
              {currentNode.sampleOutput && activeStep >= 0 && (
                <div className="rounded-md border border-border bg-muted/40 px-3 py-2">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                    Output
                  </div>
                  <div className="text-[11px] font-mono text-foreground">
                    {currentNode.sampleOutput}
                  </div>
                </div>
              )}

              {/* Confidence meter for gate node */}
              {displayNodeId === "gate" && (
                <ConfidenceMeter value={98.2} threshold={95} />
              )}

              {/* Step indicator */}
              {activeStep >= 0 && (
                <div className="flex items-center gap-1.5 pt-1">
                  {activeChain.map((id, i) => (
                    <div
                      key={id}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-all duration-300",
                        i <= activeStep ? "bg-foreground" : "bg-muted",
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Default overview */
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-foreground">
                The Read-Verify-Write Pattern
              </h3>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Every UI agent action follows three phases. Click a node to
                explore, or press <span className="font-semibold">Run Flow</span>{" "}
                to step through the chain.
              </p>

              <div className="space-y-2.5">
                {[
                  {
                    n: "1",
                    title: "Read",
                    desc: "Extract values from the DOM. Never assume state. DOM reads are ground truth.",
                    color: "#5bb98c",
                  },
                  {
                    n: "2",
                    title: "Verify",
                    desc: "Confirm correct page, account, and environment. Gate on confidence \u2265 95%.",
                    color: "#4fb8d6",
                  },
                  {
                    n: "3",
                    title: "Write",
                    desc: "Minimal mutation, then verify result. Screenshot before and after for audit.",
                    color: "#8b7ec8",
                  },
                ].map((step) => (
                  <div
                    key={step.n}
                    className="flex items-start gap-2.5 rounded-md border border-border p-2.5"
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ background: step.color }}
                    >
                      {step.n}
                    </span>
                    <div>
                      <div className="text-[11px] font-semibold text-foreground">
                        {step.title}
                      </div>
                      <div className="text-[10px] text-muted-foreground leading-relaxed">
                        {step.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
