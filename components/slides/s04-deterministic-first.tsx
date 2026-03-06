"use client"

import { useState, useMemo, useCallback } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "@/components/showcase/workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "@/components/showcase/workflow-diagram"
import {
  LogIn,
  Navigation,
  FileText,
  FormInput,
  Send,
  ShieldCheck,
  MessageSquare,
  AlertCircle,
  Clock,
  Route,
} from "lucide-react"

/* ── Node definitions ─────────────────────────────── */

const backboneBase: WfNode[] = [
  { id: "login",  shape: "rect", x: 35, y: 10, label: "Login",       sub: "Hardcoded Flow",  icon: <LogIn className="h-3 w-3" /> },
  { id: "nav",    shape: "rect", x: 35, y: 28, label: "Navigate",    sub: "Known Path",      icon: <Navigation className="h-3 w-3" /> },
  { id: "open",   shape: "rect", x: 35, y: 46, label: "Open Record", sub: "Direct URL",      icon: <FileText className="h-3 w-3" /> },
  { id: "fill",   shape: "rect", x: 35, y: 64, label: "Fill Form",   sub: "Mapped Fields",   icon: <FormInput className="h-3 w-3" /> },
  { id: "submit", shape: "rect", x: 35, y: 82, label: "Submit",      sub: "Click #submit",   icon: <Send className="h-3 w-3" /> },
]

const exceptionBase: WfNode[] = [
  { id: "mfa",      shape: "rect", x: 72, y: 10, label: "Handle MFA",     sub: "Agent Adapts",    icon: <ShieldCheck className="h-3 w-3" /> },
  { id: "popup",    shape: "rect", x: 72, y: 28, label: "Handle Popup",   sub: "Agent Dismisses", icon: <MessageSquare className="h-3 w-3" /> },
  { id: "validate", shape: "rect", x: 72, y: 46, label: "Fix Validation", sub: "Agent Corrects",  icon: <AlertCircle className="h-3 w-3" /> },
  { id: "timeout",  shape: "rect", x: 72, y: 64, label: "Handle Timeout", sub: "Agent Retries",   icon: <Clock className="h-3 w-3" /> },
  { id: "fallback", shape: "rect", x: 72, y: 82, label: "Alternate Path", sub: "Agent Finds Way", icon: <Route className="h-3 w-3" /> },
]

/* ── Edge definitions ─────────────────────────────── */

const deterministicEdges: WfEdge[] = [
  // Backbone
  { from: "login",  to: "nav",    route: "v-first" },
  { from: "nav",    to: "open",   route: "v-first" },
  { from: "open",   to: "fill",   route: "v-first" },
  { from: "fill",   to: "submit", route: "v-first" },
  // Exceptions (bidirectional represented as dashed)
  { from: "login",  to: "mfa",      route: "h-first", dashed: true },
  { from: "mfa",    to: "login",    route: "h-first", dashed: true },
  { from: "nav",    to: "popup",    route: "h-first", dashed: true },
  { from: "popup",  to: "nav",      route: "h-first", dashed: true },
  { from: "fill",   to: "validate", route: "h-first", dashed: true },
  { from: "validate", to: "fill",   route: "h-first", dashed: true },
  { from: "submit", to: "timeout",  route: "h-first", dashed: true },
  { from: "timeout", to: "submit",  route: "h-first", dashed: true },
]

const agenticEdges: WfEdge[] = [
  // All solid, no backbone distinction
  { from: "login",  to: "nav",      route: "v-first" },
  { from: "nav",    to: "open",     route: "v-first" },
  { from: "open",   to: "fill",     route: "v-first" },
  { from: "fill",   to: "submit",   route: "v-first" },
  { from: "login",  to: "mfa",      route: "h-first" },
  { from: "mfa",    to: "login",    route: "h-first" },
  { from: "nav",    to: "popup",    route: "h-first" },
  { from: "popup",  to: "nav",      route: "h-first" },
  { from: "fill",   to: "validate", route: "h-first" },
  { from: "validate", to: "fill",   route: "h-first" },
  { from: "submit", to: "timeout",  route: "h-first" },
  { from: "timeout", to: "submit",  route: "h-first" },
  // Extra cross-connections in agentic mode
  { from: "open",   to: "fallback", route: "h-first" },
  { from: "fallback", to: "open",   route: "h-first" },
]

/* ── Zone definitions ─────────────────────────────── */

const deterministicZones: WfZone[] = [
  { label: "Deterministic Backbone",    x: 25, y: 2, w: 22, h: 95, color: "#5bb98c" },
  { label: "Agentic Exception Handlers", x: 60, y: 2, w: 25, h: 95, color: "#d4915c" },
]

const agenticZones: WfZone[] = [
  { label: "Fully Agentic", x: 20, y: 2, w: 68, h: 95, color: "#d4915c" },
]

/* ── Comparison table data ────────────────────────── */

const compRows: { label: string; det: string; agent: string }[] = [
  { label: "Flow",        det: "Scripted backbone",     agent: "LLM decides each step" },
  { label: "Speed",       det: "Fast (no LLM per step)", agent: "Slow (inference each step)" },
  { label: "Cost",        det: "~$0.006 per task",       agent: "~$0.50+ per task" },
  { label: "Reliability", det: "~99%+ happy path",       agent: "~89% best case" },
  { label: "Use When",    det: "Known, repeatable flow", agent: "Unknown / dynamic UI" },
]

/* ── Component ────────────────────────────────────── */

export default function DeterministicFirstSlide() {
  const [mode, setMode] = useState<"deterministic" | "agentic">("deterministic")

  const isDet = mode === "deterministic"

  const currentNodes = useMemo<WfNode[]>(() => {
    const backbone = backboneBase.map((n) => ({
      ...n,
      category: isDet ? ("reasoning" as const) : ("data" as const),
    }))
    const exceptions = exceptionBase.map((n) => ({
      ...n,
      category: isDet ? ("data" as const) : ("data" as const),
    }))
    return [...backbone, ...exceptions]
  }, [isDet])

  const currentEdges = isDet ? deterministicEdges : agenticEdges
  const currentZones = isDet ? deterministicZones : agenticZones

  const toggleMode = useCallback(() => {
    setMode((m) => (m === "deterministic" ? "agentic" : "deterministic"))
  }, [])

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface-hover font-mono text-[10px] font-bold text-muted">
            04
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-tight">
              Deterministic First, Agentic at Edges
            </h2>
            <p className="text-[10px] text-muted">
              LLMs don&rsquo;t decide &mdash; they adapt to exceptions
            </p>
          </div>
        </div>

        {/* Toggle */}
        <button
          onClick={toggleMode}
          className={cn(
            "relative flex h-7 w-[180px] items-center rounded-full border border-border p-0.5 transition-colors",
            isDet ? "bg-surface-hover" : "bg-orange/10",
          )}
        >
          <span
            className={cn(
              "absolute h-6 w-[88px] rounded-full transition-all duration-300",
              isDet
                ? "left-0.5 bg-green/15 border border-green/40"
                : "left-[89px] bg-orange/15 border border-orange/40",
            )}
          />
          <span
            className={cn(
              "z-10 flex-1 text-center text-[10px] font-medium transition-colors",
              isDet ? "text-green" : "text-muted",
            )}
          >
            Deterministic
          </span>
          <span
            className={cn(
              "z-10 flex-1 text-center text-[10px] font-medium transition-colors",
              !isDet ? "text-orange" : "text-muted",
            )}
          >
            Full Agentic
          </span>
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left: Diagram (60%) */}
        <div className="w-[60%] border-r border-border p-3">
          <WorkflowDiagram
            nodes={currentNodes}
            edges={currentEdges}
            zones={currentZones}
          />
        </div>

        {/* Right: Detail panel (40%) */}
        <div className="w-[40%] overflow-y-auto p-4 space-y-4">
          {/* Comparison table */}
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-2">
              Approach Comparison
            </h3>
            <div className="rounded-md border border-border overflow-hidden">
              {/* Header */}
              <div className="grid grid-cols-3 border-b border-border bg-surface-hover px-2.5 py-1.5">
                <span className="text-[9px] font-mono uppercase tracking-wider text-muted">
                  Metric
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider text-green">
                  Deterministic
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider text-orange">
                  Agentic
                </span>
              </div>
              {/* Rows */}
              {compRows.map((row, i) => (
                <div
                  key={row.label}
                  className={cn(
                    "grid grid-cols-3 px-2.5 py-1.5",
                    i < compRows.length - 1 && "border-b border-border",
                  )}
                >
                  <span className="text-[10px] font-medium text-foreground">
                    {row.label}
                  </span>
                  <span
                    className={cn(
                      "text-[10px]",
                      isDet ? "text-foreground font-medium" : "text-muted",
                    )}
                  >
                    {row.det}
                  </span>
                  <span
                    className={cn(
                      "text-[10px]",
                      !isDet ? "text-foreground font-medium" : "text-muted",
                    )}
                  >
                    {row.agent}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Key stat */}
          <div className="rounded-md border border-border bg-surface/80 p-3 space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted">
              Benchmark Reality
            </div>
            <p className="text-[11px] leading-relaxed text-foreground">
              WebVoyager{" "}
              <span className="font-mono font-bold text-green">
                89.1%
              </span>
              , OSWorld{" "}
              <span className="font-mono font-bold text-orange">
                14.9%
              </span>{" "}
              &mdash; Would you trust 89% reliability for invoice approvals?
            </p>
          </div>

          {/* Design principle */}
          <div className="rounded-md border-l-2 border-foreground/20 pl-3 py-1">
            <p className="text-[11px] italic text-muted leading-relaxed">
              &ldquo;Code the happy path. Agent handles the exceptions.&rdquo;
            </p>
          </div>

          {/* Twin stat */}
          <div className="rounded-md border border-border p-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold font-mono text-foreground">150+</span>
              <span className="text-[10px] text-muted">tasks/run</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-lg font-bold font-mono text-foreground">&lt;$1</span>
              <span className="text-[10px] text-muted">per batch</span>
            </div>
            <p className="text-[10px] text-muted mt-1.5">
              Twin: Opus plans, small model executes deterministic backbone
            </p>
          </div>

          {/* Mode-specific note */}
          <div
            className={cn(
              "rounded-md p-2.5 text-[10px] leading-relaxed transition-colors duration-300",
              isDet
                ? "bg-green/10 text-green border border-green/30"
                : "bg-orange/10 text-orange border border-orange/30",
            )}
          >
            {isDet ? (
              <>
                <strong>Deterministic mode:</strong> The green backbone is hard-coded.
                Only exception handlers (orange) use LLM reasoning. This is faster,
                cheaper, and more reliable.
              </>
            ) : (
              <>
                <strong>Full agentic mode:</strong> Every step uses LLM reasoning.
                More flexible but slower, costlier, and less predictable. Use only
                when the UI is truly unknown.
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
