"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { TrendingUp, Award, ShieldAlert } from "lucide-react"

/* ── Stats data ───────────────────────────────────── */

const stats = [
  { value: "$76.8B", desc: "Projected market by 2034", icon: <TrendingUp className="h-3.5 w-3.5" /> },
  { value: "89.1%", desc: "Best benchmark (WebVoyager)", icon: <Award className="h-3.5 w-3.5" /> },
  { value: "73%", desc: "Deployments face injection risks", icon: <ShieldAlert className="h-3.5 w-3.5" /> },
]

/* ── Bridge SVG ───────────────────────────────────── */

function BridgeSVG({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox="0 0 400 100"
      className={cn(
        "w-full max-w-[400px] transition-all duration-700",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
      )}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Left box - Legacy */}
      <rect x="10" y="30" width="80" height="40" rx="6" fill="none" stroke="oklch(0.55 0.01 75)" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="50" y="47" textAnchor="middle" fontSize="7" fontWeight="600" fill="oklch(0.45 0.01 75)" fontFamily="var(--font-sans)">
        Legacy / No API
      </text>
      <text x="50" y="59" textAnchor="middle" fontSize="6" fill="oklch(0.60 0.01 75)" fontFamily="var(--font-mono)">
        no endpoints
      </text>

      {/* Bridge path */}
      <path
        d="M 90 50 C 140 10, 260 10, 310 50"
        fill="none"
        stroke="oklch(0.70 0.05 220)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Bridge support lines */}
      <line x1="130" y1="50" x2="130" y2="30" stroke="oklch(0.78 0.03 220)" strokeWidth="1" />
      <line x1="200" y1="50" x2="200" y2="15" stroke="oklch(0.78 0.03 220)" strokeWidth="1" />
      <line x1="270" y1="50" x2="270" y2="30" stroke="oklch(0.78 0.03 220)" strokeWidth="1" />
      {/* Bridge deck */}
      <line x1="90" y1="50" x2="310" y2="50" stroke="oklch(0.75 0.03 220)" strokeWidth="1.5" strokeDasharray="3 2" />

      {/* Agent icon walking across */}
      <g className="bridge-agent">
        <circle r="6" fill="oklch(0.50 0.10 220)" />
        <circle r="3" fill="oklch(0.95 0.01 220)" />
      </g>

      {/* Label on bridge */}
      <text x="200" y="70" textAnchor="middle" fontSize="7" fontWeight="600" fill="oklch(0.45 0.08 220)" fontFamily="var(--font-mono)">
        UI Agent
      </text>

      {/* Right box - API-first */}
      <rect x="310" y="30" width="80" height="40" rx="6" fill="none" stroke="oklch(0.45 0.08 150)" strokeWidth="2" />
      <text x="350" y="47" textAnchor="middle" fontSize="7" fontWeight="600" fill="oklch(0.35 0.08 150)" fontFamily="var(--font-sans)">
        API-first / Native
      </text>
      <text x="350" y="59" textAnchor="middle" fontSize="6" fill="oklch(0.50 0.06 150)" fontFamily="var(--font-mono)">
        structured data
      </text>

      {/* CSS animation for agent */}
      <style>{`
        .bridge-agent {
          animation: walkBridge 4s ease-in-out infinite;
        }
        @keyframes walkBridge {
          0%   { transform: translate(100px, 50px); }
          50%  { transform: translate(200px, 18px); }
          100% { transform: translate(300px, 50px); }
        }
      `}</style>
    </svg>
  )
}

/* ── Cover Slide ──────────────────────────────────── */

export function CoverSlide() {
  const [stage, setStage] = useState(0)

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 150),   // title
      setTimeout(() => setStage(2), 400),   // subtitle
      setTimeout(() => setStage(3), 700),   // stats
      setTimeout(() => setStage(4), 1050),  // bridge
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-5 gap-5">
      {/* Top-left badge */}
      <div
        className={cn(
          "absolute left-4 top-3 rounded-full border border-border bg-muted/60 px-3 py-0.5",
          "text-[10px] font-mono text-muted-foreground tracking-wide",
          "transition-all duration-500",
          stage >= 1 ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2",
        )}
      >
        Chapter 2 &middot; UI Agent Engineering Disciplines
      </div>

      {/* Title */}
      <h1
        className={cn(
          "text-2xl md:text-3xl font-bold text-foreground text-center leading-tight tracking-tight",
          "transition-all duration-600",
          stage >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3",
        )}
      >
        UI Agents: The Bridge, Not the Destination
      </h1>

      {/* Subtitle */}
      <p
        className={cn(
          "text-sm text-muted-foreground text-center -mt-2 max-w-md",
          "transition-all duration-500",
          stage >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
        )}
      >
        When APIs don&rsquo;t exist, UI agents fill the gap &mdash; temporarily
      </p>

      {/* Stat cards */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-center gap-4 mt-1",
          "transition-all duration-500",
          stage >= 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3",
        )}
      >
        {stats.map((s, i) => (
          <div
            key={i}
            className={cn(
              "flex flex-col items-center border-2 rounded-lg p-4 min-w-[130px]",
              "border-border bg-card/50 backdrop-blur-sm",
              "transition-all duration-400",
            )}
            style={{ transitionDelay: `${i * 100}ms` }}
          >
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              {s.icon}
            </div>
            <span className="text-xl font-bold font-mono text-foreground">{s.value}</span>
            <span className="text-[10px] text-muted-foreground text-center mt-0.5 leading-tight">
              {s.desc}
            </span>
          </div>
        ))}
      </div>

      {/* Bridge illustration */}
      <div className="mt-2 w-full flex justify-center">
        <BridgeSVG visible={stage >= 4} />
      </div>
    </div>
  )
}
