"use client"

import { useCallback, useMemo } from "react"
import { cn } from "@/lib/utils"

/* ── Types ─────────────────────────────────────────── */

export type NodeCategory = "reasoning" | "tool" | "memory" | "io" | "decision" | "data"

export interface WfNode {
  id: string
  label: string
  sub?: string
  x: number
  y: number
  shape?: "rect" | "diamond" | "circle" | "pill"
  category?: NodeCategory
  color?: string
  icon?: React.ReactNode
  sampleOutput?: string
}

export interface WfEdge {
  from: string
  to: string
  label?: string
  dashed?: boolean
  animated?: boolean
  route?: "h-first" | "v-first"
}

export interface WfZone {
  label: string
  x: number; y: number; w: number; h: number
  color?: string
}

interface Props {
  nodes: WfNode[]
  edges: WfEdge[]
  zones?: WfZone[]
  activeChain?: string[]
  activeStep?: number
  activeNodeId?: string | null
  onNodeClick?: (id: string) => void
  compact?: boolean
}

/* ── Dark theme colour palette ────────────────────── */

const CAT: Record<NodeCategory, { bg: string; border: string; text: string; fill: string }> = {
  reasoning: { bg: "#141417", border: "#22c55e", text: "#86efac", fill: "#22c55e" },
  tool:      { bg: "#141417", border: "#a855f7", text: "#d8b4fe", fill: "#a855f7" },
  memory:    { bg: "#141417", border: "#06b6d4", text: "#67e8f9", fill: "#06b6d4" },
  io:        { bg: "#141417", border: "#8b8b95", text: "#c4c4cc", fill: "#8b8b95" },
  decision:  { bg: "#141417", border: "#3b82f6", text: "#93c5fd", fill: "#3b82f6" },
  data:      { bg: "#141417", border: "#f59e0b", text: "#fcd34d", fill: "#f59e0b" },
}

/* ── Geometry helpers ──────────────────────────────── */

const W = 1000, H = 560
const NW = 108, NH = 52

function pos(n: WfNode) {
  return { cx: (n.x / 100) * W, cy: (n.y / 100) * H }
}

function anchorPt(n: WfNode, side: "l" | "r" | "t" | "b") {
  const { cx, cy } = pos(n)
  const hw = n.shape === "circle" ? 20 : n.shape === "diamond" ? 28 : NW / 2
  const hh = n.shape === "circle" ? 20 : n.shape === "diamond" ? 28 : NH / 2
  if (side === "l") return { x: cx - hw, y: cy }
  if (side === "r") return { x: cx + hw, y: cy }
  if (side === "t") return { x: cx, y: cy - hh }
  return { x: cx, y: cy + hh }
}

function edgePath(from: WfNode, to: WfNode, route: "h-first" | "v-first" = "h-first") {
  const fp = pos(from), tp = pos(to)
  const dx = tp.cx - fp.cx, dy = tp.cy - fp.cy
  const hs = dx > 0 ? "r" : "l"
  const vs = dy > 0 ? "b" : "t"

  let a: { x: number; y: number }, b: { x: number; y: number }
  if (route === "h-first") {
    a = anchorPt(from, hs)
    b = anchorPt(to, Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? "t" : "b") : (dx > 0 ? "l" : "r"))
  } else {
    a = anchorPt(from, vs)
    b = anchorPt(to, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "l" : "r") : (dy > 0 ? "t" : "b"))
  }

  if (route === "h-first") {
    const mx = b.x
    return `M${a.x},${a.y} L${mx},${a.y} L${mx},${b.y} L${b.x},${b.y}`
  } else {
    const my = b.y
    return `M${a.x},${a.y} L${a.x},${my} L${b.x},${my} L${b.x},${b.y}`
  }
}

/* ── Component ─────────────────────────────────────── */

export function WorkflowDiagram({ nodes, edges, zones, activeChain, activeStep = -1, activeNodeId, onNodeClick, compact }: Props) {

  const activeSet = useMemo(() => {
    if (!activeChain || activeStep < 0) return new Set<string>()
    return new Set(activeChain.slice(0, activeStep + 1))
  }, [activeChain, activeStep])

  const isNodeActive = useCallback(
    (id: string) => activeNodeId === id || activeSet.has(id),
    [activeNodeId, activeSet],
  )

  const nodeMap = useMemo(() => {
    const m: Record<string, WfNode> = {}
    nodes.forEach((n) => (m[n.id] = n))
    return m
  }, [nodes])

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <marker id="arrow" viewBox="0 0 10 7" refX="10" refY="3.5" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,3.5 L0,7z" fill="#5a5a65" />
        </marker>
        <marker id="arrow-active" viewBox="0 0 10 7" refX="10" refY="3.5" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,3.5 L0,7z" fill="#3b82f6" />
        </marker>
      </defs>

      {/* Zones */}
      {zones?.map((z, i) => {
        const x = (z.x / 100) * W, y = (z.y / 100) * H
        const w = (z.w / 100) * W, h = (z.h / 100) * H
        return (
          <g key={`z-${i}`}>
            <rect x={x} y={y} width={w} height={h} rx={8}
              fill="none" stroke={z.color || "#3a3a42"} strokeWidth={1.5} strokeDasharray="6 3" opacity={0.6} />
            <text x={x + 8} y={y + 14} fontSize={10} fill={z.color || "#5a5a65"} fontFamily="var(--font-mono)" opacity={0.7}>
              {z.label}
            </text>
          </g>
        )
      })}

      {/* Edges */}
      {edges.map((e, i) => {
        const from = nodeMap[e.from], to = nodeMap[e.to]
        if (!from || !to) return null
        const d = edgePath(from, to, e.route)
        const bothActive = isNodeActive(e.from) && isNodeActive(e.to)
        return (
          <g key={`e-${i}`}>
            <path d={d} fill="none"
              stroke={bothActive ? "#3b82f6" : "#3a3a42"}
              strokeWidth={bothActive ? 2 : 1.5}
              strokeDasharray={e.dashed ? "5 3" : undefined}
              markerEnd={`url(#${bothActive ? "arrow-active" : "arrow"})`}
              opacity={bothActive ? 1 : 0.5}
            />
            {e.label && (() => {
              const fp = pos(from), tp = pos(to)
              const mx = (fp.cx + tp.cx) / 2, my = (fp.cy + tp.cy) / 2
              return (
                <text x={mx} y={my - 6} textAnchor="middle" fontSize={9}
                  fill={bothActive ? "#93c5fd" : "#5a5a65"}
                  fontFamily="var(--font-mono)">
                  {e.label}
                </text>
              )
            })()}
          </g>
        )
      })}

      {/* Nodes */}
      {nodes.map((n) => {
        const { cx, cy } = pos(n)
        const cat = n.category ? CAT[n.category] : null
        const bg = cat?.bg || "#141417"
        const border = cat?.border || n.color || "#5a5a65"
        const textColor = cat?.text || "#e8e8ed"
        const active = isNodeActive(n.id)
        const isCurrent = activeNodeId === n.id

        return (
          <g key={n.id}
            onClick={() => onNodeClick?.(n.id)}
            className={cn("transition-all duration-300", onNodeClick && "cursor-pointer")}
            opacity={activeStep >= 0 && !active ? 0.35 : 1}
          >
            {/* Shape */}
            {n.shape === "circle" ? (
              <circle cx={cx} cy={cy} r={20} fill={bg} stroke={border}
                strokeWidth={isCurrent ? 3 : 2} />
            ) : n.shape === "diamond" ? (
              <polygon
                points={`${cx},${cy - 28} ${cx + 34},${cy} ${cx},${cy + 28} ${cx - 34},${cy}`}
                fill={bg} stroke={border} strokeWidth={isCurrent ? 3 : 2} />
            ) : n.shape === "pill" ? (
              <rect x={cx - NW / 2} y={cy - NH / 2} width={NW} height={NH} rx={NH / 2}
                fill={bg} stroke={border} strokeWidth={isCurrent ? 3 : 2} />
            ) : (
              <rect x={cx - NW / 2} y={cy - NH / 2} width={NW} height={NH} rx={8}
                fill={bg} stroke={border} strokeWidth={isCurrent ? 3 : 2} />
            )}

            {/* Active glow */}
            {isCurrent && n.shape !== "diamond" && n.shape !== "circle" && (
              <rect x={cx - NW / 2 - 3} y={cy - NH / 2 - 3} width={NW + 6} height={NH + 6} rx={10}
                fill="none" stroke={border} strokeWidth={1} opacity={0.3} className="node-pulse" />
            )}

            {/* Icon */}
            {n.icon && (
              <foreignObject x={cx - 7} y={cy - (n.sub ? 18 : 7)} width={14} height={14}>
                <div className="flex items-center justify-center" style={{ color: border }}>
                  {n.icon}
                </div>
              </foreignObject>
            )}

            {/* Label */}
            <text x={cx} y={cy + (n.icon ? (n.sub ? 1 : 5) : (n.sub ? -4 : 4))}
              textAnchor="middle" fontSize={11} fontWeight={600} fill={textColor}
              fontFamily="var(--font-sans)">
              {n.label}
            </text>

            {/* Sub label */}
            {n.sub && (
              <text x={cx} y={cy + (n.icon ? 13 : 10)} textAnchor="middle" fontSize={8}
                fill={textColor} opacity={0.7} fontFamily="var(--font-mono)">
                {n.sub}
              </text>
            )}

            {/* Sample output tooltip */}
            {isCurrent && n.sampleOutput && (
              <g>
                <rect x={cx - 90} y={cy + (n.shape === "diamond" ? 32 : NH / 2 + 6)}
                  width={180} height={28} rx={4} fill="#1c1c21" opacity={0.95} />
                <text x={cx} y={cy + (n.shape === "diamond" ? 50 : NH / 2 + 24)}
                  textAnchor="middle" fontSize={8} fill="#86efac"
                  fontFamily="var(--font-mono)">
                  {n.sampleOutput.length > 50 ? n.sampleOutput.slice(0, 50) + "\u2026" : n.sampleOutput}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
