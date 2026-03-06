"use client"

import { useState, useCallback, useEffect } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "../workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "../workflow-diagram"
import {
  Play,
  RotateCcw,
  CircleDot,
  LogIn,
  Compass,
  BookOpen,
  ShieldCheck,
  PenTool,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  DatabaseBackup,
  ChevronRight,
  Info,
} from "lucide-react"

/* ── Diagram data ─────────────────────────────────── */

const nodes: WfNode[] = [
  // Happy path
  { id: "start", label: "Start", x: 5, y: 25, shape: "circle", category: "io", icon: <CircleDot className="h-3 w-3" /> },
  { id: "login", label: "Login", sub: "Authenticate", x: 18, y: 25, category: "io", icon: <LogIn className="h-3 w-3" /> },
  { id: "navigate", label: "Navigate", sub: "Go to Module", x: 32, y: 25, category: "tool", icon: <Compass className="h-3 w-3" /> },
  { id: "read", label: "Read Data", sub: "Extract Values", x: 46, y: 25, category: "reasoning", icon: <BookOpen className="h-3 w-3" /> },
  { id: "cp1", label: "Checkpoint", sub: "Save State", x: 60, y: 25, shape: "diamond", category: "decision", icon: <ShieldCheck className="h-3 w-3" /> },
  { id: "write", label: "Write", sub: "Submit/Save", x: 74, y: 25, category: "tool", icon: <PenTool className="h-3 w-3" /> },
  { id: "cp2", label: "Verify", sub: "Check Result", x: 88, y: 25, shape: "diamond", category: "decision", icon: <CheckCircle2 className="h-3 w-3" /> },
  { id: "done", label: "Done", x: 96, y: 25, shape: "circle", category: "reasoning", icon: <CheckCircle2 className="h-3 w-3" /> },
  // Recovery path
  { id: "expired", label: "Session Expired?", x: 32, y: 72, shape: "diamond", category: "data", icon: <AlertTriangle className="h-3 w-3" /> },
  { id: "relogin", label: "Re-login", sub: "Restore Auth", x: 50, y: 72, category: "io", icon: <KeyRound className="h-3 w-3" /> },
  { id: "restore", label: "Restore", sub: "Load Checkpoint", x: 68, y: 72, category: "memory", icon: <DatabaseBackup className="h-3 w-3" /> },
]

const edges: WfEdge[] = [
  // Happy path
  { from: "start", to: "login", route: "h-first" },
  { from: "login", to: "navigate", route: "h-first" },
  { from: "navigate", to: "read", route: "h-first" },
  { from: "read", to: "cp1", route: "h-first" },
  { from: "cp1", to: "write", route: "h-first" },
  { from: "write", to: "cp2", route: "h-first" },
  { from: "cp2", to: "done", route: "h-first" },
  // Recovery path
  { from: "navigate", to: "expired", dashed: true, route: "v-first", label: "401/Redirect" },
  { from: "expired", to: "relogin", route: "h-first", label: "Yes" },
  { from: "relogin", to: "restore", route: "h-first" },
  { from: "restore", to: "cp1", route: "h-first" },
]

const zones: WfZone[] = [
  { label: "Happy Path", x: 2, y: 5, w: 97, h: 40, color: "#5bb98c" },
  { label: "Recovery Path", x: 22, y: 55, w: 58, h: 40, color: "#d4915c" },
]

/* ── Active chain for step-through ────────────────── */

const happyChain = ["start", "login", "navigate", "read", "cp1", "write", "cp2", "done"]

/* ── Detail card data ─────────────────────────────── */

interface DetailCard {
  title: string
  desc?: string
  points: string[]
  color: string
}

const details: Record<string, DetailCard> = {
  cp1: {
    title: "Checkpoint Strategy",
    points: [
      "Save BEFORE every write action",
      "Store: URL, form values, step index",
      "Include session tokens",
      "Enable resume from any step",
    ],
    color: "#4fb8d6",
  },
  expired: {
    title: "Session Detection",
    points: [
      "Watch for 401 responses",
      "Detect login page redirects",
      "Monitor auth cookie expiry",
      "Check for missing nav elements",
    ],
    color: "#d4915c",
  },
  restore: {
    title: "State Restoration",
    points: [
      "Load last saved checkpoint",
      "Verify page state matches",
      "Re-navigate if needed",
      "Continue from saved step",
    ],
    color: "#4fb8a6",
  },
}

/* ── Component ────────────────────────────────────── */

export function StateCheckpointsSlide() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [step, setStep] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)

  const handleNodeClick = useCallback((id: string) => {
    setSelectedNode((prev) => (prev === id ? null : id))
  }, [])

  const runFlow = useCallback(() => {
    if (isRunning) return
    setIsRunning(true)
    setStep(0)
    setSelectedNode(null)
  }, [isRunning])

  const resetFlow = useCallback(() => {
    setIsRunning(false)
    setStep(-1)
    setSelectedNode(null)
  }, [])

  // Auto-step when running
  useEffect(() => {
    if (!isRunning || step < 0) return
    if (step >= happyChain.length - 1) {
      // Flow complete
      const timer = setTimeout(() => {
        setIsRunning(false)
      }, 1200)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(() => {
      setStep((s) => s + 1)
      setSelectedNode(happyChain[step + 1] || null)
    }, 800)
    return () => clearTimeout(timer)
  }, [isRunning, step])

  const detail = selectedNode ? details[selectedNode] : null

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-primary/10 text-xs font-bold font-mono text-primary">
            02
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground leading-tight">
              State Awareness &amp; Checkpoints
            </span>
            <span className="text-[10px] text-muted-foreground leading-tight">
              Track where you are, recover when things fail
            </span>
          </div>
        </div>

        {/* Run Flow button */}
        <div className="flex items-center gap-1.5">
          {step >= 0 && (
            <button
              onClick={resetFlow}
              className={cn(
                "flex items-center gap-1 rounded-md border border-border px-2 py-1",
                "text-[10px] font-mono text-muted-foreground",
                "hover:bg-muted/50 transition-colors",
              )}
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
          <button
            onClick={runFlow}
            disabled={isRunning}
            className={cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1",
              "text-[10px] font-semibold font-mono transition-colors",
              isRunning
                ? "bg-primary/20 text-primary/60 cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            <Play className="h-3 w-3" />
            {isRunning ? `Step ${step + 1}/${happyChain.length}` : "Run Flow"}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left panel - Diagram */}
        <div className="w-[65%] border-r border-border p-3 flex items-center justify-center">
          <WorkflowDiagram
            nodes={nodes}
            edges={edges}
            zones={zones}
            activeChain={happyChain}
            activeStep={step}
            activeNodeId={selectedNode}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Right panel - Detail */}
        <div className="w-[35%] flex flex-col overflow-y-auto p-4 gap-3">
          {detail ? (
            /* Selected node detail */
            <div className="animate-in fade-in slide-in-from-right-2 duration-300">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: detail.color }}
                />
                <h3 className="text-xs font-bold text-foreground">{detail.title}</h3>
              </div>
              {detail.desc && (
                <p className="text-[10px] text-muted-foreground leading-relaxed mb-3">
                  {detail.desc}
                </p>
              )}
              <div className="flex flex-col gap-1.5">
                {detail.points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                    <span className="text-[10px] text-foreground leading-tight">{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Default - general info */
            <div className="animate-in fade-in duration-300">
              <div className="flex items-center gap-1.5 mb-3">
                <Info className="h-3 w-3 text-muted-foreground" />
                <h3 className="text-xs font-bold text-foreground">Why State Tracking?</h3>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed mb-3">
                Long-running UI automations fail without state awareness. Sessions expire,
                pages reload, and network errors interrupt workflows. Checkpointing lets the
                agent resume from the last known-good state instead of restarting from scratch.
              </p>

              <div className="rounded-md border border-border p-2.5 mb-3 bg-muted/30">
                <p className="text-[10px] font-semibold text-foreground mb-1">Key Insight</p>
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Stagehand auto-caching: &lt;5% selector failures over 30 days on live sites.
                  Checkpoints reduce end-to-end retry cost by up to 80%.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="text-[10px] font-semibold text-foreground mb-0.5">Checkpoint includes:</div>
                {["Current URL & scroll position", "Form field values", "Step index in workflow", "Session & auth tokens", "DOM snapshot hash"].map(
                  (item, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                      <span className="text-[10px] text-foreground leading-tight">{item}</span>
                    </div>
                  ),
                )}
              </div>

              <div className="mt-3 rounded border border-dashed border-border p-2">
                <p className="text-[9px] text-muted-foreground leading-relaxed text-center">
                  Click &ldquo;Run Flow&rdquo; to step through the happy path, or click any node for details
                </p>
              </div>
            </div>
          )}

          {/* Step indicator when running */}
          {isRunning && step >= 0 && (
            <div className="mt-auto pt-2 border-t border-border">
              <div className="flex items-center gap-1 flex-wrap">
                {happyChain.map((id, i) => (
                  <div
                    key={id}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      i <= step ? "bg-primary w-4" : "bg-muted-foreground/20 w-1.5",
                    )}
                  />
                ))}
              </div>
              <p className="text-[9px] font-mono text-muted-foreground mt-1.5">
                {step < happyChain.length ? `Running: ${happyChain[step]}` : "Complete"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
