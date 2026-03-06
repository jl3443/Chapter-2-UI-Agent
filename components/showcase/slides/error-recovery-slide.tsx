"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "../workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "../workflow-diagram"
import {
  AlertTriangle,
  Search,
  AlertCircle,
  Clock,
  MapPin,
  HelpCircle,
  RefreshCw,
  Wrench,
  LogIn,
  GitBranch,
  User,
} from "lucide-react"

/* ── Nodes ────────────────────────────────────────── */

const nodes: WfNode[] = [
  // Root
  {
    id: "error",
    shape: "diamond",
    x: 20,
    y: 15,
    category: "data",
    label: "Error Detected",
    icon: <AlertTriangle className="h-3 w-3" />,
  },
  // Error types
  {
    id: "notfound",
    shape: "rect",
    x: 8,
    y: 42,
    category: "tool",
    label: "Element Not Found",
    icon: <Search className="h-3 w-3" />,
  },
  {
    id: "validation",
    shape: "rect",
    x: 28,
    y: 42,
    category: "tool",
    label: "Validation Error",
    icon: <AlertCircle className="h-3 w-3" />,
  },
  {
    id: "session",
    shape: "rect",
    x: 48,
    y: 42,
    category: "tool",
    label: "Session Expired",
    icon: <Clock className="h-3 w-3" />,
  },
  {
    id: "navfail",
    shape: "rect",
    x: 68,
    y: 42,
    category: "tool",
    label: "Nav Failed",
    icon: <MapPin className="h-3 w-3" />,
  },
  {
    id: "unknown",
    shape: "rect",
    x: 88,
    y: 42,
    category: "data",
    label: "Unknown",
    icon: <HelpCircle className="h-3 w-3" />,
  },
  // Recovery strategies
  {
    id: "r_retry",
    shape: "rect",
    x: 8,
    y: 75,
    category: "reasoning",
    label: "Retry + Alt Selector",
    icon: <RefreshCw className="h-3 w-3" />,
  },
  {
    id: "r_fix",
    shape: "rect",
    x: 28,
    y: 75,
    category: "reasoning",
    label: "Read Error \u2192 Fix",
    icon: <Wrench className="h-3 w-3" />,
  },
  {
    id: "r_relogin",
    shape: "rect",
    x: 48,
    y: 75,
    category: "reasoning",
    label: "Re-login \u2192 Restore",
    icon: <LogIn className="h-3 w-3" />,
  },
  {
    id: "r_alt",
    shape: "rect",
    x: 68,
    y: 75,
    category: "reasoning",
    label: "Alternate Path",
    icon: <GitBranch className="h-3 w-3" />,
  },
  {
    id: "r_human",
    shape: "rect",
    x: 88,
    y: 75,
    category: "memory",
    label: "Escalate to Human",
    icon: <User className="h-3 w-3" />,
  },
]

/* ── Edges ────────────────────────────────────────── */

const edges: WfEdge[] = [
  // Error classification
  { from: "error", to: "notfound",   route: "v-first", dashed: true },
  { from: "error", to: "validation", route: "v-first", dashed: true },
  { from: "error", to: "session",    route: "v-first", dashed: true },
  { from: "error", to: "navfail",    route: "v-first", dashed: true },
  { from: "error", to: "unknown",    route: "v-first", dashed: true },
  // Recovery mappings
  { from: "notfound",   to: "r_retry",   route: "v-first" },
  { from: "validation", to: "r_fix",     route: "v-first" },
  { from: "session",    to: "r_relogin", route: "v-first" },
  { from: "navfail",    to: "r_alt",     route: "v-first" },
  { from: "unknown",    to: "r_human",   route: "v-first" },
]

/* ── Zones ────────────────────────────────────────── */

const zones: WfZone[] = [
  { label: "Error Classification",  x: 2, y: 30, w: 96, h: 22, color: "#e06060" },
  { label: "Recovery Strategies",    x: 2, y: 62, w: 96, h: 30, color: "#5bb98c" },
]

/* ── Error type IDs for cycling ───────────────────── */

const errorTypes = ["notfound", "validation", "session", "navfail", "unknown"] as const

/* ── Detail content ───────────────────────────────── */

interface ErrorDetail {
  title: string
  strategy: string[]
  stat?: string
  key?: string
}

const errorDetails: Record<string, ErrorDetail> = {
  notfound: {
    title: "Element Not Found",
    strategy: [
      "Wait + retry (loading may be in progress)",
      "Try alternate locator (id \u2192 aria-label \u2192 text \u2192 position)",
      "Check for layout changes or responsive breakpoints",
    ],
    stat: "Stagehand <5% failure over 30 days",
  },
  validation: {
    title: "Validation Error",
    strategy: [
      "Read error message from DOM",
      "Identify which field failed validation",
      "Correct the value based on error context",
      "Re-submit the form",
    ],
    key: "Don\u2019t retry the same action \u2014 read and adapt",
  },
  session: {
    title: "Session Expired",
    strategy: [
      "Detect signal (401 status, login redirect)",
      "Re-authenticate via credential manager",
      "Restore checkpoint (last known good state)",
      "Continue from where the task left off",
    ],
  },
  navfail: {
    title: "Navigation Failed",
    strategy: [
      "Verify URL is correct and accessible",
      "Try alternate navigation path",
      "Use search or menu as fallback",
      "Fall back to direct URL construction",
    ],
  },
  unknown: {
    title: "Unknown Error",
    strategy: [
      "Screenshot current state immediately",
      "Log full DOM state for debugging",
      "Escalate to human operator",
    ],
    key: "NEVER guess and retry \u2014 unknown errors require human judgment",
  },
}

/* ── Component ────────────────────────────────────── */

export function ErrorRecoverySlide() {
  const [selectedError, setSelectedError] = useState<string | null>(null)
  const [cycleIndex, setCycleIndex] = useState(0)
  const [autoCycling, setAutoCycling] = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Auto-cycle through error types
  useEffect(() => {
    if (!autoCycling) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % errorTypes.length)
    }, 2500)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [autoCycling])

  const handleNodeClick = useCallback((id: string) => {
    if (errorTypes.includes(id as typeof errorTypes[number])) {
      setSelectedError(id)
      setAutoCycling(false)
    } else if (id === "error") {
      setSelectedError(null)
      setAutoCycling(true)
    }
  }, [])

  // Determine which node is highlighted
  const highlightedError = selectedError ?? errorTypes[cycleIndex]
  // Also highlight the corresponding recovery node
  const recoveryMap: Record<string, string> = {
    notfound: "r_retry",
    validation: "r_fix",
    session: "r_relogin",
    navfail: "r_alt",
    unknown: "r_human",
  }
  const highlightedRecovery = recoveryMap[highlightedError]

  const activeChain = ["error", highlightedError, highlightedRecovery]
  const detail = errorDetails[highlightedError]

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted font-mono text-[10px] font-bold text-muted-foreground">
            05
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-tight">
              Error Handling &amp; Recovery
            </h2>
            <p className="text-[10px] text-muted-foreground">
              Classify, recover, or escalate &mdash; never guess
            </p>
          </div>
        </div>
        {/* Auto-cycle indicator */}
        <div className="flex items-center gap-2">
          {!autoCycling && (
            <button
              onClick={() => {
                setSelectedError(null)
                setAutoCycling(true)
              }}
              className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[10px] font-medium text-muted-foreground hover:bg-muted/60 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              Auto-cycle
            </button>
          )}
          {autoCycling && (
            <div className="flex items-center gap-1.5">
              {errorTypes.map((id, i) => (
                <div
                  key={id}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-all duration-300",
                    i === cycleIndex ? "bg-foreground scale-125" : "bg-muted-foreground/30",
                  )}
                />
              ))}
            </div>
          )}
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
            activeStep={2}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Right: Detail panel (40%) */}
        <div className="w-[40%] overflow-y-auto p-4">
          {detail ? (
            <div key={highlightedError} className="space-y-3">
              {/* Error type header */}
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-md bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400">
                  <AlertTriangle className="h-3 w-3" />
                </div>
                <h3 className="text-xs font-semibold text-foreground">
                  {detail.title}
                </h3>
              </div>

              {/* Recovery strategy */}
              <div className="space-y-1.5">
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">
                  Recovery Strategy
                </div>
                <ol className="space-y-1">
                  {detail.strategy.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-[8px] font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-[11px] text-muted-foreground leading-relaxed">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Stat or key insight */}
              {detail.stat && (
                <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-0.5">
                    Benchmark
                  </div>
                  <div className="text-[11px] font-medium text-foreground">
                    {detail.stat}
                  </div>
                </div>
              )}

              {detail.key && (
                <div className="rounded-md border-l-2 border-orange-400 dark:border-orange-500 bg-orange-50 dark:bg-orange-950/20 px-3 py-2">
                  <div className="text-[11px] font-medium text-orange-800 dark:text-orange-300">
                    {detail.key}
                  </div>
                </div>
              )}

              {/* Error type navigation */}
              <div className="flex flex-wrap gap-1 pt-2 border-t border-border">
                {errorTypes.map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      setSelectedError(id)
                      setAutoCycling(false)
                    }}
                    className={cn(
                      "rounded-md px-2 py-1 text-[9px] font-medium transition-colors",
                      highlightedError === id
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted/60",
                    )}
                  >
                    {errorDetails[id].title}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Default: taxonomy overview */
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-foreground">
                Error Taxonomy
              </h3>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Every error must be classified before recovery. Click an error
                type to explore its recovery strategy, or watch the auto-cycle.
              </p>

              <div className="space-y-2">
                {errorTypes.map((id) => {
                  const d = errorDetails[id]
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        setSelectedError(id)
                        setAutoCycling(false)
                      }}
                      className="w-full flex items-start gap-2.5 rounded-md border border-border p-2.5 text-left hover:bg-muted/40 transition-colors"
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 mt-0.5">
                        <AlertCircle className="h-3 w-3" />
                      </span>
                      <div>
                        <div className="text-[11px] font-semibold text-foreground">
                          {d.title}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {d.strategy.length} step recovery
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Summary stats */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-md border border-border p-2.5 text-center">
                  <div className="text-lg font-bold font-mono text-foreground">5</div>
                  <div className="text-[9px] text-muted-foreground">Error Classes</div>
                </div>
                <div className="rounded-md border border-border p-2.5 text-center">
                  <div className="text-lg font-bold font-mono text-foreground">4</div>
                  <div className="text-[9px] text-muted-foreground">Auto-recoverable</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
