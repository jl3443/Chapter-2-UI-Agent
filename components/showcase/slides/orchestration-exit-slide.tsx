"use client"

import { useState, useCallback, useMemo } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "../workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "../workflow-diagram"
import {
  Workflow,
  Radio,
  Clock,
  ListOrdered,
  Bot,
  ArrowRight,
  Building,
  Users,
  Globe,
  Plug,
  BarChart3,
  GitBranch,
  Power,
  CheckSquare,
} from "lucide-react"

/* ── Current State data ───────────────────────────── */

const currentNodes: WfNode[] = [
  // Event Sources
  { id: "workflow", shape: "rect", x: 15, y: 10, category: "reasoning", label: "Workflow Engine", sub: "Temporal / Airflow", icon: <Workflow className="h-3 w-3" /> },
  { id: "events", shape: "rect", x: 40, y: 10, category: "io", label: "Event Bus", sub: "Kafka / SQS", icon: <Radio className="h-3 w-3" /> },
  { id: "schedule", shape: "rect", x: 65, y: 10, category: "data", label: "Schedule", sub: "Cron / Timer", icon: <Clock className="h-3 w-3" /> },

  // UI Agent Runner
  { id: "queue", shape: "rect", x: 15, y: 42, category: "memory", label: "Task Queue", icon: <ListOrdered className="h-3 w-3" /> },
  { id: "executor", shape: "rect", x: 40, y: 42, category: "tool", label: "Agent Executor", sub: "Browser + LLM", icon: <Bot className="h-3 w-3" /> },
  { id: "callback", shape: "rect", x: 65, y: 42, category: "io", label: "Result Callback", icon: <ArrowRight className="h-3 w-3" /> },

  // Target Systems
  { id: "erp", shape: "rect", x: 20, y: 75, category: "io", label: "ERP", icon: <Building className="h-3 w-3" /> },
  { id: "crm", shape: "rect", x: 45, y: 75, category: "io", label: "CRM", icon: <Users className="h-3 w-3" /> },
  { id: "legacy", shape: "rect", x: 70, y: 75, category: "data", label: "Legacy Portal", sub: "No API", icon: <Globe className="h-3 w-3" /> },
]

const currentEdges: WfEdge[] = [
  { from: "workflow", to: "queue", route: "v-first" },
  { from: "events", to: "queue", route: "v-first" },
  { from: "schedule", to: "queue", route: "v-first" },
  { from: "queue", to: "executor", route: "h-first" },
  { from: "executor", to: "callback", route: "h-first" },
  { from: "callback", to: "workflow", route: "v-first", dashed: true, label: "Status" },
  { from: "executor", to: "erp", route: "v-first" },
  { from: "executor", to: "crm", route: "v-first" },
  { from: "executor", to: "legacy", route: "v-first" },
]

const currentZones: WfZone[] = [
  { label: "Event Sources", x: 5, y: 2, w: 75, h: 22 },
  { label: "UI Agent Runner", x: 5, y: 30, w: 75, h: 25, color: "#8b7ec8" },
  { label: "Target Systems", x: 10, y: 62, w: 70, h: 30 },
]

/* ── Future State data ────────────────────────────── */

const futureNodes: WfNode[] = [
  // Event Sources (same)
  { id: "workflow", shape: "rect", x: 15, y: 10, category: "reasoning", label: "Workflow Engine", sub: "Temporal / Airflow", icon: <Workflow className="h-3 w-3" /> },
  { id: "events", shape: "rect", x: 40, y: 10, category: "io", label: "Event Bus", sub: "Kafka / SQS", icon: <Radio className="h-3 w-3" /> },
  { id: "schedule", shape: "rect", x: 65, y: 10, category: "data", label: "Schedule", sub: "Cron / Timer", icon: <Clock className="h-3 w-3" /> },

  // UI Agent Runner - executor becomes API Gateway
  { id: "queue", shape: "rect", x: 15, y: 42, category: "memory", label: "Task Queue", icon: <ListOrdered className="h-3 w-3" /> },
  { id: "executor", shape: "rect", x: 40, y: 42, category: "reasoning", label: "API Gateway", sub: "Direct Integration", icon: <Plug className="h-3 w-3" /> },
  { id: "callback", shape: "rect", x: 65, y: 42, category: "io", label: "Result Callback", icon: <ArrowRight className="h-3 w-3" /> },

  // Target Systems - legacy becomes "API Available"
  { id: "erp", shape: "rect", x: 20, y: 75, category: "io", label: "ERP", icon: <Building className="h-3 w-3" /> },
  { id: "crm", shape: "rect", x: 45, y: 75, category: "io", label: "CRM", icon: <Users className="h-3 w-3" /> },
  { id: "legacy", shape: "rect", x: 70, y: 75, category: "io", label: "API Available", sub: "Modernized", icon: <Globe className="h-3 w-3" /> },

  // API Route bridge node
  { id: "api_route", shape: "rect", x: 40, y: 58, category: "reasoning", label: "API Route", sub: "Native Integration", icon: <Plug className="h-3 w-3" /> },

  // Exit strategy side panel nodes
  { id: "monitor", shape: "rect", x: 88, y: 25, category: "reasoning", label: "Monitor", sub: "Success Rate", icon: <BarChart3 className="h-3 w-3" /> },
  { id: "switch", shape: "diamond", x: 88, y: 50, category: "decision", label: "API Ready?", icon: <GitBranch className="h-3 w-3" /> },
  { id: "decom", shape: "rect", x: 88, y: 75, category: "memory", label: "Decommission", sub: "UI Agent Retired", icon: <Power className="h-3 w-3" /> },
]

const futureEdges: WfEdge[] = [
  { from: "workflow", to: "queue", route: "v-first" },
  { from: "events", to: "queue", route: "v-first" },
  { from: "schedule", to: "queue", route: "v-first" },
  { from: "queue", to: "executor", route: "h-first" },
  { from: "executor", to: "callback", route: "h-first" },
  { from: "callback", to: "workflow", route: "v-first", dashed: true, label: "Status" },
  { from: "executor", to: "erp", route: "v-first" },
  { from: "executor", to: "crm", route: "v-first" },
  // Deprecated path to legacy
  { from: "executor", to: "legacy", route: "v-first", dashed: true, label: "Deprecated" },
  // New API route
  { from: "executor", to: "api_route", route: "v-first" },
  { from: "api_route", to: "legacy", route: "v-first" },
  // Exit strategy edges
  { from: "monitor", to: "switch", route: "v-first" },
  { from: "switch", to: "decom", route: "v-first" },
]

const futureZones: WfZone[] = [
  { label: "Event Sources", x: 5, y: 2, w: 75, h: 22 },
  { label: "API Gateway (was UI Agent Runner)", x: 5, y: 30, w: 75, h: 25, color: "#5bb98c" },
  { label: "Target Systems", x: 10, y: 62, w: 70, h: 30 },
  { label: "Exit Strategy", x: 82, y: 14, w: 15, h: 76, color: "#d4915c" },
]

/* ── Detail content ───────────────────────────────── */

interface Detail {
  title: string
  content: string
}

const details: Record<string, Detail> = {
  queue: {
    title: "Task Queue",
    content: "Decouple event sources from execution. Enable retry, priority, rate limiting. Dead letter queue for failed tasks.",
  },
  executor: {
    title: "Agent Executor",
    content: "Headless browser + LLM. Executes Read-Verify-Write pattern. Timeout: 5min/task. Circuit breaker: >30% failure rate \u2192 stop & alert.",
  },
  callback: {
    title: "Result Callback",
    content: "Report back to workflow engine. Include: success/failure, evidence artifacts, execution metrics. Enable downstream automation.",
  },
  legacy: {
    title: "Legacy Portal",
    content: "The reason UI agents exist. No API, closed source, vendor-locked. UI agent bridges the gap until modernization.",
  },
  workflow: {
    title: "Workflow Engine",
    content: "Temporal or Airflow orchestrates multi-step business processes. UI agent tasks are just one step in the pipeline.",
  },
  events: {
    title: "Event Bus",
    content: "Kafka or SQS delivers async events. Invoice created, order placed, approval needed \u2014 each triggers a UI agent task.",
  },
  schedule: {
    title: "Schedule",
    content: "Cron-based triggers for recurring tasks. Daily report generation, weekly reconciliation, monthly compliance checks.",
  },
  erp: {
    title: "ERP System",
    content: "Enterprise resource planning. Often has partial API coverage. UI agent handles the screens that lack endpoints.",
  },
  crm: {
    title: "CRM System",
    content: "Customer relationship management. Modern CRMs have good APIs. UI agent handles custom views and legacy modules.",
  },
  api_route: {
    title: "API Route",
    content: "Native API integration replaces browser automation. Faster, cheaper, more reliable. The goal state for every UI agent task.",
  },
  monitor: {
    title: "Monitor",
    content: "Track success rate, execution time, token cost per task. Dashboard alerts when metrics degrade. Data drives the exit decision.",
  },
  switch: {
    title: "API Ready?",
    content: "Decision gate: when the API alternative reaches 99.9% parity with UI agent capabilities, trigger the switch.",
  },
  decom: {
    title: "Decommission",
    content: "Retire the UI agent gracefully. Feature flag rollout: 1% \u2192 10% \u2192 50% \u2192 100% API. Keep UI agent as fallback for 30 days.",
  },
}

/* ── Exit strategy checklist ──────────────────────── */

const exitChecklist = [
  "Track: success rate, execution time, token cost",
  "When API alternative reaches 99.9% \u2192 switch",
  "Feature flag: API path vs UI fallback",
  "Decommission: the best UI agent makes itself unnecessary",
]

const exitPrinciple = "UI agents are a BRIDGE. Plan their retirement from day one."

/* ── Component ────────────────────────────────────── */

export function OrchestrationExitSlide() {
  const [isFuture, setIsFuture] = useState(false)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  const nodes = useMemo(() => (isFuture ? futureNodes : currentNodes), [isFuture])
  const edgesData = useMemo(() => (isFuture ? futureEdges : currentEdges), [isFuture])
  const zonesData = useMemo(() => (isFuture ? futureZones : currentZones), [isFuture])

  const handleNodeClick = useCallback((id: string) => {
    setSelectedNode((prev) => (prev === id ? null : id))
  }, [])

  const handleToggle = useCallback(() => {
    setIsFuture((prev) => !prev)
    setSelectedNode(null)
  }, [])

  const detail = selectedNode ? details[selectedNode] : null
  const currentNode = selectedNode
    ? nodes.find((n) => n.id === selectedNode)
    : null

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted font-mono text-[10px] font-bold text-muted-foreground">
            09
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-tight">
              Orchestration &amp; Exit Strategy
            </h2>
            <p className="text-[10px] text-muted-foreground">
              UI agents in the enterprise stack &mdash; and planning their retirement
            </p>
          </div>
        </div>

        {/* Toggle button */}
        <button
          onClick={handleToggle}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10px] font-medium transition-all duration-300",
            isFuture
              ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/30 hover:bg-emerald-500/20"
              : "bg-foreground text-background hover:bg-foreground/90",
          )}
        >
          <div
            className={cn(
              "h-2 w-2 rounded-full transition-colors",
              isFuture ? "bg-emerald-500" : "bg-background",
            )}
          />
          {isFuture ? "Future State" : "Current State"}
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left: Diagram (60%) */}
        <div className="w-[60%] border-r border-border p-3">
          <WorkflowDiagram
            nodes={nodes}
            edges={edgesData}
            zones={zonesData}
            activeNodeId={selectedNode}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Right: Detail panel (40%) */}
        <div className="w-[40%] overflow-y-auto p-4">
          {detail && currentNode ? (
            /* Node detail */
            <div className="space-y-3 animate-in fade-in slide-in-from-right-2 duration-300">
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  {currentNode.icon}
                </div>
                <h3 className="text-xs font-semibold text-foreground">
                  {detail.title}
                </h3>
              </div>

              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {detail.content}
              </p>

              {/* State indicator */}
              <div className="rounded-md border border-border bg-muted/40 px-3 py-2">
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                  State
                </div>
                <div className="text-[11px] font-medium text-foreground">
                  {isFuture ? "Future (API-first)" : "Current (UI Agent)"}
                </div>
              </div>

              {/* Extra context for specific nodes in future mode */}
              {isFuture && selectedNode === "executor" && (
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                  <div className="text-[10px] font-semibold text-emerald-700 mb-1">
                    Transformed
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Browser + LLM replaced by direct API integration.
                    Faster, cheaper, no screenshot overhead.
                  </p>
                </div>
              )}

              {isFuture && selectedNode === "legacy" && (
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                  <div className="text-[10px] font-semibold text-emerald-700 mb-1">
                    Modernized
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    API now available. UI agent deprecated.
                    Native integration is faster and more reliable.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Default: Exit Strategy checklist */
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-foreground">
                {isFuture ? "Exit Strategy" : "Orchestration Overview"}
              </h3>

              {!isFuture ? (
                <>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    UI agents slot into existing enterprise orchestration. Click
                    a node to explore the architecture. Toggle to{" "}
                    <span className="font-semibold">Future State</span> to see
                    the exit plan.
                  </p>

                  <div className="space-y-2">
                    {[
                      { label: "Event-Driven", desc: "Workflow engines, event buses, and schedulers trigger tasks", color: "#5bb98c" },
                      { label: "Decoupled Queue", desc: "Task queue enables retry, priority, and rate limiting", color: "#4fb8a6" },
                      { label: "Agent Executor", desc: "Headless browser + LLM runs Read-Verify-Write", color: "#8b7ec8" },
                      { label: "Result Callback", desc: "Evidence and metrics flow back to orchestrator", color: "#8b8fa0" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-start gap-2.5 rounded-md border border-border p-2"
                      >
                        <div
                          className="mt-0.5 h-2 w-2 shrink-0 rounded-full"
                          style={{ background: item.color }}
                        />
                        <div>
                          <div className="text-[11px] font-semibold text-foreground leading-tight">
                            {item.label}
                          </div>
                          <div className="text-[10px] text-muted-foreground leading-relaxed">
                            {item.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Every UI agent should plan its own retirement. Track metrics
                    and switch to native APIs when ready.
                  </p>

                  <div className="space-y-2">
                    {exitChecklist.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 rounded-md border border-border p-2"
                      >
                        <CheckSquare className="h-3 w-3 shrink-0 mt-0.5 text-emerald-600" />
                        <span className="text-[10px] text-foreground leading-relaxed">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Design principle callout */}
                  <div className="rounded-md border-2 border-dashed border-border bg-muted/30 px-3 py-3">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                      Design Principle
                    </div>
                    <p className="text-[11px] font-semibold text-foreground leading-relaxed">
                      {exitPrinciple}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
