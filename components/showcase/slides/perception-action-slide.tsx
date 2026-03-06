"use client"

import { useState, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"
import { WorkflowDiagram } from "../workflow-diagram"
import type { WfNode, WfEdge, WfZone } from "../workflow-diagram"
import {
  Inbox,
  Code,
  Eye,
  Layers,
  MousePointerClick,
  Keyboard,
  ArrowDownUp,
  Navigation,
  Activity,
  ChevronRight,
  Sparkles,
} from "lucide-react"

/* ── Diagram data ─────────────────────────────────── */

const nodes: WfNode[] = [
  { id: "task", label: "Task Input", sub: "Natural Language", x: 5, y: 50, shape: "circle", category: "io", icon: <Inbox className="h-3 w-3" /> },
  { id: "dom", label: "DOM / A11y Tree", sub: "Preferred \u00b7 Fast", x: 25, y: 28, category: "reasoning", icon: <Code className="h-3 w-3" /> },
  { id: "vision", label: "Computer Vision", sub: "Fallback \u00b7 Screenshots", x: 25, y: 72, category: "tool", icon: <Eye className="h-3 w-3" /> },
  { id: "hybrid", label: "Hybrid Grounding", sub: "DOM + Visual + Position", x: 48, y: 50, category: "memory", icon: <Layers className="h-3 w-3" /> },
  { id: "click", label: "Click", sub: "Left/Right/Double", x: 70, y: 20, category: "tool", icon: <MousePointerClick className="h-3 w-3" /> },
  { id: "type", label: "Type", sub: "Text Input", x: 70, y: 40, category: "reasoning", icon: <Keyboard className="h-3 w-3" /> },
  { id: "scroll", label: "Scroll", sub: "Up/Down/To", x: 70, y: 60, category: "io", icon: <ArrowDownUp className="h-3 w-3" /> },
  { id: "nav", label: "Navigate", sub: "URL/Link/Tab", x: 70, y: 80, category: "data", icon: <Navigation className="h-3 w-3" /> },
  { id: "state", label: "Page State", sub: "Updated DOM", x: 93, y: 50, shape: "circle", category: "decision", icon: <Activity className="h-3 w-3" /> },
]

const edges: WfEdge[] = [
  { from: "task", to: "dom" },
  { from: "task", to: "vision" },
  { from: "dom", to: "hybrid", route: "h-first" },
  { from: "vision", to: "hybrid", route: "h-first" },
  { from: "hybrid", to: "click", route: "h-first" },
  { from: "hybrid", to: "type", route: "h-first" },
  { from: "hybrid", to: "scroll", route: "h-first" },
  { from: "hybrid", to: "nav", route: "h-first" },
  { from: "click", to: "state", route: "h-first" },
  { from: "type", to: "state", route: "h-first" },
  { from: "scroll", to: "state", route: "h-first" },
  { from: "nav", to: "state", route: "h-first" },
  { from: "state", to: "dom", dashed: true, label: "Observe", route: "v-first" },
]

const zones: WfZone[] = [
  { label: "Perception", x: 15, y: 8, w: 42, h: 84, color: "#5bb98c" },
  { label: "Action", x: 60, y: 8, w: 22, h: 84, color: "#8b7ec8" },
]

/* ── Detail card data ─────────────────────────────── */

interface DetailCard {
  title: string
  desc: string
  points: string[]
  color: string
}

const details: Record<string, DetailCard> = {
  dom: {
    title: "DOM / Accessibility Tree",
    desc: "Industry standard: Stagehand v3 and Playwright MCP both use Accessibility Tree as primary input. 44% faster than raw DOM. Microsoft OmniParser\u2019s Set-of-Mark overlays improved GPT-4V accuracy from 70.5% to 93.8%.",
    points: ["Structured, semantic data", "Token-efficient", "Deterministic selectors", "Needs good a11y markup"],
    color: "#5bb98c",
  },
  vision: {
    title: "Computer Vision",
    desc: "Used when DOM is unavailable: remote desktop, Canvas apps, image-heavy UIs. Each screenshot adds ~0.8s latency.",
    points: ["Works on ANY UI", "No DOM dependency", "Expensive (image tokens)", "Pixel-counting errors"],
    color: "#8b7ec8",
  },
  hybrid: {
    title: "Hybrid Grounding",
    desc: "Best practice: A11y tree for 80% of reliable steps, vision for 20% requiring visual verification. Stagehand auto-caches successful selectors.",
    points: ["Best of both worlds", "Resilient to changes", "<5% re-prompting over 30 days"],
    color: "#4fb8a6",
  },
}

const actionTypes = [
  { id: "click", label: "Click", desc: "Left, right, double-click interactions", color: "#8b7ec8" },
  { id: "type", label: "Type", desc: "Keyboard text entry and input", color: "#5bb98c" },
  { id: "scroll", label: "Scroll", desc: "Viewport scrolling and element reveal", color: "#8b8fa0" },
  { id: "nav", label: "Navigate", desc: "URL navigation, link clicks, tabs", color: "#d4915c" },
]

/* ── Auto-highlight cycle ─────────────────────────── */

const cycleIds = ["dom", "vision", "hybrid", "click", "type", "scroll", "nav"]

/* ── Component ────────────────────────────────────── */

export function PerceptionActionSlide() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [autoIndex, setAutoIndex] = useState(0)
  const [autoActive, setAutoActive] = useState(true)

  // Auto-cycle when nothing is manually selected
  useEffect(() => {
    if (!autoActive) return
    const interval = setInterval(() => {
      setAutoIndex((prev) => (prev + 1) % cycleIds.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [autoActive])

  const handleNodeClick = useCallback((id: string) => {
    setAutoActive(false)
    setSelectedNode((prev) => (prev === id ? null : id))
  }, [])

  // Resume auto after 8s of no interaction
  useEffect(() => {
    if (autoActive) return
    const timer = setTimeout(() => {
      setAutoActive(true)
      setSelectedNode(null)
    }, 8000)
    return () => clearTimeout(timer)
  }, [autoActive, selectedNode])

  const activeNodeId = selectedNode || cycleIds[autoIndex]
  const detail = selectedNode ? details[selectedNode] : null

  return (
    <div className="flex h-full flex-col">
      {/* Title bar */}
      <div className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-primary/10 text-xs font-bold font-mono text-primary">
          01
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-foreground leading-tight">Perception &amp; Action</span>
          <span className="text-[10px] text-muted-foreground leading-tight">
            How UI agents see the screen and interact with elements
          </span>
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
            activeNodeId={activeNodeId}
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
              <p className="text-[10px] text-muted-foreground leading-relaxed mb-3">
                {detail.desc}
              </p>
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
            /* Default - action types overview */
            <div className="animate-in fade-in duration-300">
              <div className="flex items-center gap-1.5 mb-3">
                <Sparkles className="h-3 w-3 text-muted-foreground" />
                <h3 className="text-xs font-bold text-foreground">Action Primitives</h3>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed mb-3">
                All UI interaction reduces to four atomic actions. The agent picks the right one based on grounded element type.
              </p>
              <div className="flex flex-col gap-2">
                {actionTypes.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => handleNodeClick(a.id)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md border border-border p-2",
                      "hover:bg-muted/50 transition-colors text-left",
                    )}
                  >
                    <div
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: a.color }}
                    />
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold text-foreground leading-tight">{a.label}</span>
                      <span className="text-[9px] text-muted-foreground leading-tight">{a.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-3 rounded border border-dashed border-border p-2">
                <p className="text-[9px] text-muted-foreground leading-relaxed text-center">
                  Click any node on the diagram for details
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
