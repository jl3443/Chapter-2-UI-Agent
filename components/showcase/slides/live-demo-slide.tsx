"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram, type WfNode, type WfEdge } from "../workflow-diagram"
import {
  Play,
  LogIn,
  Navigation,
  Eye,
  CheckCircle,
  Shield,
  Camera,
  MousePointerClick,
  CheckCircle2,
  Check,
} from "lucide-react"

/* ── Log entries ──────────────────────────────────── */

interface LogEntry {
  time: string
  prefix: string
  color: string
  message: string
  isComplete?: boolean
}

const LOG_ENTRIES: LogEntry[] = [
  { time: "12:34:00", prefix: "SYSTEM",   color: "#9ca3af", message: "Starting invoice approval workflow..." },
  { time: "12:34:01", prefix: "LOGIN",    color: "#6ba3d6", message: "Authenticating to ERP system... \u2713" },
  { time: "12:34:02", prefix: "NAV",      color: "#8b7ec8", message: "Navigating to /erp/invoices/4521" },
  { time: "12:34:03", prefix: "READ",     color: "#5bb98c", message: "Invoice #4521: Acme Corp, $12,450.00" },
  { time: "12:34:04", prefix: "VERIFY",   color: "#4fb8a6", message: "PO match: $12,450.00 = $12,450.00 \u2713" },
  { time: "12:34:04", prefix: "GATE",     color: "#c8983c", message: "Confidence: 98.2% (threshold: 95%) \u2192 PASS" },
  { time: "12:34:05", prefix: "EVIDENCE", color: "#4fb8d6", message: "Screenshot: before_approve_4521.png" },
  { time: "12:34:05", prefix: "WRITE",    color: "#8b7ec8", message: "Click: button#approve-btn" },
  { time: "12:34:06", prefix: "VERIFY",   color: "#4fb8a6", message: 'Toast: "Invoice #4521 approved" \u2713' },
  { time: "12:34:06", prefix: "EVIDENCE", color: "#4fb8d6", message: "Screenshot: after_approve_4521.png" },
  { time: "12:34:07", prefix: "COMPLETE", color: "#5bb98c", message: "Invoice #4521 approved (6.2s, $0.03)", isComplete: true },
]

/* ── Workflow data ────────────────────────────────── */

const NODES: WfNode[] = [
  { id: "start", shape: "circle", x: 5, y: 50, category: "io", label: "Start", icon: <Play className="h-3 w-3" />, sampleOutput: "Workflow initiated" },
  { id: "login", shape: "rect", x: 18, y: 30, category: "io", label: "Login to ERP", sub: "Authenticate", icon: <LogIn className="h-3 w-3" />, sampleOutput: "Session: authenticated \u2713" },
  { id: "nav", shape: "rect", x: 18, y: 70, category: "tool", label: "Navigate", sub: "\u2192 Invoices", icon: <Navigation className="h-3 w-3" />, sampleOutput: "/erp/invoices/4521" },
  { id: "read", shape: "rect", x: 38, y: 30, category: "reasoning", label: "Read Invoice", sub: "#4521", icon: <Eye className="h-3 w-3" />, sampleOutput: "Acme Corp \u00b7 $12,450.00 \u00b7 PO-2024-0891" },
  { id: "verify", shape: "rect", x: 38, y: 70, category: "reasoning", label: "Verify Match", sub: "PO Comparison", icon: <CheckCircle className="h-3 w-3" />, sampleOutput: "PO: $12,450.00 = Invoice: $12,450.00 \u2713" },
  { id: "gate", shape: "diamond", x: 56, y: 50, category: "decision", label: "98.2%", sub: "\u226595% Gate", icon: <Shield className="h-3 w-3" />, sampleOutput: "Confidence: 98.2% \u2192 PASS" },
  { id: "screenshot1", shape: "rect", x: 72, y: 30, category: "memory", label: "Screenshot", sub: "Before Write", icon: <Camera className="h-3 w-3" />, sampleOutput: "Saved: before_approve_4521.png" },
  { id: "approve", shape: "rect", x: 72, y: 70, category: "tool", label: "Click Approve", sub: "button#approve", icon: <MousePointerClick className="h-3 w-3" />, sampleOutput: "click \u2192 button#approve-btn" },
  { id: "verify2", shape: "rect", x: 88, y: 30, category: "reasoning", label: "Verify Toast", sub: "Success?", icon: <CheckCircle2 className="h-3 w-3" />, sampleOutput: "Toast: 'Invoice #4521 approved' \u2713" },
  { id: "screenshot2", shape: "rect", x: 88, y: 70, category: "memory", label: "Screenshot", sub: "After Write", icon: <Camera className="h-3 w-3" />, sampleOutput: "Saved: after_approve_4521.png" },
  { id: "done", shape: "circle", x: 96, y: 50, category: "reasoning", label: "Done", icon: <Check className="h-3 w-3" /> },
]

const ACTIVE_CHAIN = ["start", "login", "nav", "read", "verify", "gate", "screenshot1", "approve", "verify2", "screenshot2", "done"]

const EDGES: WfEdge[] = [
  { from: "start", to: "login", route: "h-first" },
  { from: "login", to: "read", route: "v-first" },
  { from: "start", to: "nav", route: "h-first" },
  { from: "nav", to: "verify", route: "v-first" },
  { from: "read", to: "gate", route: "h-first" },
  { from: "verify", to: "gate", route: "h-first" },
  { from: "gate", to: "screenshot1", route: "h-first" },
  { from: "gate", to: "approve", route: "h-first" },
  { from: "screenshot1", to: "verify2", route: "h-first" },
  { from: "approve", to: "screenshot2", route: "h-first" },
  { from: "verify2", to: "done", route: "h-first" },
  { from: "screenshot2", to: "done", route: "h-first" },
]

/* ── Component ────────────────────────────────────── */

export function LiveDemoSlide() {
  const [step, setStep] = useState(-1)
  const [running, setRunning] = useState(false)
  const [visibleLogs, setVisibleLogs] = useState<number[]>([])
  const logRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const reset = useCallback(() => {
    setStep(-1)
    setVisibleLogs([])
    setRunning(false)
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  const runDemo = useCallback(() => {
    reset()
    setRunning(true)
    let current = 0
    // Small delay before starting
    setTimeout(() => {
      setStep(0)
      setVisibleLogs([0])
      current = 1

      timerRef.current = setInterval(() => {
        if (current > 10) {
          if (timerRef.current) clearInterval(timerRef.current)
          setRunning(false)
          return
        }
        setStep(current)
        setVisibleLogs((prev) => [...prev, current])
        current++
      }, 1200)
    }, 300)
  }, [reset])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [visibleLogs])

  const isComplete = step >= 10

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 font-mono text-xs font-bold text-primary">
            06
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground leading-tight">
              Live Demo: Invoice Approval
            </h2>
            <p className="text-[10px] text-muted-foreground font-mono">
              Read-Verify-Write in action
            </p>
          </div>
        </div>
        <button
          onClick={running ? reset : runDemo}
          className={cn(
            "rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-200",
            running
              ? "bg-muted text-muted-foreground hover:bg-muted/80"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {running ? "Reset" : "Run Demo"}
        </button>
      </div>

      {/* Main content */}
      <div className="flex flex-1 gap-3 px-5 pb-4 min-h-0">
        {/* Left Panel - Workflow Diagram (55%) */}
        <div className="w-[55%] rounded-lg border border-border bg-card/30 p-2">
          <WorkflowDiagram
            nodes={NODES}
            edges={EDGES}
            activeChain={ACTIVE_CHAIN}
            activeStep={step}
            activeNodeId={step >= 0 ? ACTIVE_CHAIN[step] : null}
            compact
          />
        </div>

        {/* Right Panel - Terminal (45%) */}
        <div className="flex w-[45%] flex-col rounded-lg border border-border bg-[#0d1117] overflow-hidden">
          {/* Terminal title bar */}
          <div className="flex items-center justify-between border-b border-white/5 px-3 py-1.5">
            <span className="font-mono text-[9px] font-medium tracking-wider text-white/50">
              EXECUTION LOG
            </span>
            <div className="flex items-center gap-1.5">
              {running && (
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
                </span>
              )}
              <span className={cn("font-mono text-[9px]", running ? "text-green-400" : "text-white/30")}>
                {running ? "Running" : step >= 10 ? "Complete" : "Idle"}
              </span>
            </div>
          </div>

          {/* Log content */}
          <div ref={logRef} className="flex-1 overflow-y-auto px-3 py-2 scrollbar-thin">
            {visibleLogs.map((logIdx) => {
              const entry = LOG_ENTRIES[logIdx]
              if (!entry) return null
              return (
                <div
                  key={logIdx}
                  className="animate-log-entry font-mono text-[10px] leading-relaxed"
                >
                  <span className="text-white/30">[{entry.time}]</span>{" "}
                  <span className="text-white/40">
                    {entry.isComplete ? "\u2713" : "\u25cf"}
                  </span>{" "}
                  <span className="font-semibold" style={{ color: entry.color }}>
                    {entry.prefix.padEnd(8)}
                  </span>{" "}
                  <span className="text-white/70">{entry.message}</span>
                </div>
              )
            })}

            {/* Blinking cursor */}
            {!isComplete && (
              <span className="inline-block h-3 w-[5px] animate-pulse bg-white/40 align-middle" />
            )}
          </div>

          {/* Summary bar */}
          {isComplete && (
            <div className="border-t border-white/5 bg-white/[0.02] px-3 py-1.5">
              <p className="font-mono text-[9px] text-green-400/80">
                Total: 6.2s &middot; 11 steps &middot; 3 screenshots &middot; Cost: $0.03
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Inline animation styles */}
      <style jsx>{`
        @keyframes logEntry {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-log-entry {
          animation: logEntry 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
