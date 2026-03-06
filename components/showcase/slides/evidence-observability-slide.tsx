"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "../workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "../workflow-diagram"
import {
  Navigation,
  Eye,
  CheckCircle,
  Camera,
  PenTool,
  CheckCircle2,
  FileText,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Zap,
  Database,
} from "lucide-react"

/* ── Nodes ────────────────────────────────────────── */

const nodes: WfNode[] = [
  // Execution timeline (top row)
  { id: "s1", shape: "rect", x: 6, y: 35, category: "io", label: "Navigate", sub: "0.8s", icon: <Navigation className="h-3 w-3" /> },
  { id: "s2", shape: "rect", x: 19, y: 35, category: "reasoning", label: "Read", sub: "1.2s", icon: <Eye className="h-3 w-3" /> },
  { id: "s3", shape: "rect", x: 32, y: 35, category: "reasoning", label: "Verify", sub: "0.3s", icon: <CheckCircle className="h-3 w-3" /> },
  { id: "s4", shape: "rect", x: 45, y: 35, category: "memory", label: "Screenshot", sub: "0.5s", icon: <Camera className="h-3 w-3" /> },
  { id: "s5", shape: "rect", x: 58, y: 35, category: "tool", label: "Write", sub: "0.4s", icon: <PenTool className="h-3 w-3" /> },
  { id: "s6", shape: "rect", x: 71, y: 35, category: "reasoning", label: "Verify Result", sub: "1.0s", icon: <CheckCircle2 className="h-3 w-3" /> },
  { id: "s7", shape: "rect", x: 84, y: 35, category: "memory", label: "Screenshot", sub: "0.5s", icon: <Camera className="h-3 w-3" /> },
  { id: "s8", shape: "rect", x: 95, y: 35, category: "memory", label: "Log", sub: "0.2s", icon: <FileText className="h-3 w-3" /> },

  // Evidence artifact nodes (bottom row)
  { id: "dom", shape: "pill", x: 18, y: 78, category: "reasoning", label: "DOM Snapshots" },
  { id: "screenshots", shape: "pill", x: 40, y: 78, category: "memory", label: "Screenshots" },
  { id: "logs", shape: "pill", x: 62, y: 78, category: "io", label: "Action Logs" },
  { id: "errors", shape: "pill", x: 84, y: 78, category: "data", label: "Error Traces" },
]

/* ── Edges ────────────────────────────────────────── */

const edges: WfEdge[] = [
  // Timeline chain
  { from: "s1", to: "s2", route: "h-first", animated: true },
  { from: "s2", to: "s3", route: "h-first", animated: true },
  { from: "s3", to: "s4", route: "h-first", animated: true },
  { from: "s4", to: "s5", route: "h-first", animated: true },
  { from: "s5", to: "s6", route: "h-first", animated: true },
  { from: "s6", to: "s7", route: "h-first", animated: true },
  { from: "s7", to: "s8", route: "h-first", animated: true },

  // Evidence links (dashed, v-first)
  { from: "s2", to: "dom", route: "v-first", dashed: true },
  { from: "s4", to: "screenshots", route: "v-first", dashed: true },
  { from: "s7", to: "screenshots", route: "v-first", dashed: true },
  { from: "s5", to: "logs", route: "v-first", dashed: true },
  { from: "s6", to: "errors", route: "v-first", dashed: true },
]

/* ── Zones ────────────────────────────────────────── */

const zones: WfZone[] = [
  { label: "Execution Timeline", x: 1, y: 12, w: 98, h: 45, color: "#4fb8d6" },
  { label: "Evidence Artifacts", x: 8, y: 65, w: 84, h: 28, color: "#5bb98c" },
]

/* ── Active chain ─────────────────────────────────── */

const activeChain = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]

/* ── Detail content ───────────────────────────────── */

interface EvidencePacket {
  action: string
  duration: string
  tokens?: string
  artifacts: string[]
}

const stepDetails: Record<string, EvidencePacket> = {
  s1: {
    action: "Navigate to /erp/invoices/4521",
    duration: "0.8s",
    tokens: "120 in / 15 out",
    artifacts: ["URL change detected", "Page load complete"],
  },
  s4: {
    action: "Screenshot before write",
    duration: "0.5s",
    artifacts: ["before_approve_4521.png", "Viewport: 1920x1080", "Format: PNG"],
  },
  s5: {
    action: "Click button#approve-btn",
    duration: "0.4s",
    tokens: "85 in / 12 out",
    artifacts: ["Selector: #approve-btn", "Element: <button>", "Text: 'Approve'"],
  },
}

const artifactDetails: Record<string, string> = {
  dom: "DOM Snapshots capture the full page structure at checkpoints. Fast (<0.1s). Enables exact element replay.",
  screenshots: "Visual evidence of screen state. Before/after every write. ~0.8s overhead each. Required for compliance.",
  logs: "Every action logged: timestamp, type, target, input, result, duration, cost. Complete audit trail.",
  errors: "Stack traces, screenshots at failure, DOM state. Enables post-mortem debugging.",
}

/* ── Component ────────────────────────────────────── */

export function EvidenceObservabilitySlide() {
  const [activeStep, setActiveStep] = useState(-1)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const currentNodeId =
    activeStep >= 0 && activeStep < activeChain.length ? activeChain[activeStep] : null

  const displayNodeId = currentNodeId ?? selectedNode

  /* Auto-advance when playing */
  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    setSelectedNode(null)
    setActiveStep(0)
    intervalRef.current = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= activeChain.length - 1) {
          setPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 1500)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [playing])

  const handlePlay = useCallback(() => {
    if (playing) {
      setPlaying(false)
    } else {
      setPlaying(true)
    }
  }, [playing])

  const handleReset = useCallback(() => {
    setPlaying(false)
    setActiveStep(-1)
    setSelectedNode(null)
  }, [])

  const handleNodeClick = useCallback(
    (id: string) => {
      if (playing) return
      setActiveStep(-1)
      setSelectedNode((prev) => (prev === id ? null : id))
    },
    [playing],
  )

  /* Determine which detail to show */
  const isStepNode = displayNodeId?.startsWith("s")
  const isArtifactNode = displayNodeId && !isStepNode
  const stepPacket = displayNodeId && isStepNode ? stepDetails[displayNodeId] : null
  const artifactText = displayNodeId && isArtifactNode ? artifactDetails[displayNodeId] : null
  const currentNode = displayNodeId
    ? nodes.find((n) => n.id === displayNodeId)
    : null

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted font-mono text-[10px] font-bold text-muted-foreground">
            08
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-tight">
              Evidence &amp; Observability
            </h2>
            <p className="text-[10px] text-muted-foreground">
              If you can&apos;t replay it, you can&apos;t trust it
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
            onClick={handlePlay}
            className={cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors",
              playing
                ? "border border-border bg-card text-muted-foreground hover:bg-muted/60"
                : "bg-foreground text-background hover:bg-foreground/90",
            )}
          >
            {playing ? (
              <>
                <Pause className="h-3 w-3" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                Play
              </>
            )}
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
          {stepPacket && currentNode ? (
            /* Step evidence packet */
            <div className="space-y-3 animate-in fade-in slide-in-from-right-2 duration-300">
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  {currentNode.icon}
                </div>
                <h3 className="text-xs font-semibold text-foreground">
                  Evidence Packet
                </h3>
              </div>

              {/* Action */}
              <div className="rounded-md border border-border bg-muted/40 px-3 py-2">
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                  Action
                </div>
                <div className="text-[11px] font-mono text-foreground">
                  {stepPacket.action}
                </div>
              </div>

              {/* Metrics row */}
              <div className="flex gap-2">
                <div className="flex-1 rounded-md border border-border p-2">
                  <div className="flex items-center gap-1 text-[9px] text-muted-foreground mb-0.5">
                    <Clock className="h-3 w-3" />
                    Duration
                  </div>
                  <div className="text-[11px] font-mono font-semibold text-foreground">
                    {stepPacket.duration}
                  </div>
                </div>
                {stepPacket.tokens && (
                  <div className="flex-1 rounded-md border border-border p-2">
                    <div className="flex items-center gap-1 text-[9px] text-muted-foreground mb-0.5">
                      <Zap className="h-3 w-3" />
                      Tokens
                    </div>
                    <div className="text-[11px] font-mono font-semibold text-foreground">
                      {stepPacket.tokens}
                    </div>
                  </div>
                )}
              </div>

              {/* Artifacts */}
              <div>
                <div className="flex items-center gap-1 text-[9px] text-muted-foreground mb-1.5">
                  <Database className="h-3 w-3" />
                  Artifacts
                </div>
                <div className="space-y-1">
                  {stepPacket.artifacts.map((a, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 rounded border border-border bg-card px-2 py-1"
                    >
                      <div className="h-1 w-1 rounded-full bg-muted-foreground shrink-0" />
                      <span className="text-[10px] font-mono text-foreground">{a}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step progress */}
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
          ) : artifactText && currentNode ? (
            /* Artifact detail */
            <div className="space-y-3 animate-in fade-in slide-in-from-right-2 duration-300">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                <h3 className="text-xs font-semibold text-foreground">
                  {currentNode.label}
                </h3>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {artifactText}
              </p>
            </div>
          ) : (
            /* Default overview */
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-foreground">
                Observability Overview
              </h3>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Every step in the execution timeline generates evidence artifacts.
                Click a node to inspect its evidence packet, or press{" "}
                <span className="font-semibold">Play</span> to step through the
                trace.
              </p>

              <div className="rounded-md border border-border bg-muted/40 px-3 py-2.5">
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-2">
                  Cost Summary
                </div>
                <p className="text-[11px] leading-relaxed text-foreground">
                  Total overhead: ~15-20% of execution time.
                </p>
                <p className="text-[10px] leading-relaxed text-muted-foreground mt-1.5">
                  Worth it for: SOX compliance, GDPR audit, debugging, agent training.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { label: "DOM Snapshots", desc: "Full page structure at checkpoints", color: "#5bb98c" },
                  { label: "Screenshots", desc: "Visual proof before/after writes", color: "#4fb8a6" },
                  { label: "Action Logs", desc: "Complete timestamped audit trail", color: "#8b8fa0" },
                  { label: "Error Traces", desc: "Stack traces + DOM at failure", color: "#d4915c" },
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
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
