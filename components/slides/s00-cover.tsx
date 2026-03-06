"use client";

import { HeroLayout } from "@/components/ui/layouts";

/* ── Animated agent constellation SVG ── */
function AgentConstellation() {
  const nodes = [
    { id: "core", label: "Agent", x: 200, y: 175, r: 32, color: "#3b82f6" },
    { id: "perceive", label: "Perceive", x: 80, y: 80, r: 22, color: "#22c55e" },
    { id: "act", label: "Act", x: 320, y: 80, r: 22, color: "#a855f7" },
    { id: "verify", label: "Verify", x: 60, y: 280, r: 22, color: "#06b6d4" },
    { id: "recover", label: "Recover", x: 340, y: 270, r: 22, color: "#f59e0b" },
    { id: "secure", label: "Secure", x: 200, y: 40, r: 18, color: "#ef4444" },
    { id: "exit", label: "Exit", x: 200, y: 320, r: 18, color: "#22c55e" },
  ];

  const edges = [
    ["core", "perceive"], ["core", "act"], ["core", "verify"],
    ["core", "recover"], ["core", "secure"], ["core", "exit"],
    ["perceive", "secure"], ["act", "secure"], ["perceive", "verify"],
    ["act", "recover"], ["verify", "exit"], ["recover", "exit"],
  ];

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

  return (
    <svg viewBox="0 0 400 360" className="w-full h-full max-h-[380px]">
      <defs>
        {nodes.map(n => (
          <radialGradient key={`g-${n.id}`} id={`glow-${n.id}`}>
            <stop offset="0%" stopColor={n.color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={n.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      {/* Glow halos */}
      {nodes.map(n => (
        <circle key={`h-${n.id}`} cx={n.x} cy={n.y} r={n.r * 2.5}
          fill={`url(#glow-${n.id})`} className="animate-pulse" />
      ))}

      {/* Edges with staggered animation */}
      {edges.map(([from, to], i) => {
        const a = nodeMap[from], b = nodeMap[to];
        return (
          <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
            stroke="#2a2a30" strokeWidth="1" strokeDasharray="4 4"
            className="animate-fade-in" style={{ animationDelay: `${0.8 + i * 0.05}s` }} />
        );
      })}

      {/* Nodes */}
      {nodes.map((n, i) => (
        <g key={n.id} className="animate-scale-in" style={{ animationDelay: `${0.3 + i * 0.08}s`, transformOrigin: `${n.x}px ${n.y}px` }}>
          <circle cx={n.x} cy={n.y} r={n.r}
            fill="#141417" stroke={n.color} strokeWidth={n.id === "core" ? 2 : 1.5} />
          <text x={n.x} y={n.y + (n.id === "core" ? 1 : 1)} textAnchor="middle" dominantBaseline="central"
            fill={n.color} fontSize={n.id === "core" ? 13 : 9} fontWeight={n.id === "core" ? 700 : 600}
            fontFamily="var(--font-mono)">
            {n.label}
          </text>
        </g>
      ))}

      {/* Orbiting particle */}
      <circle r="2" fill="#3b82f6" opacity="0.7">
        <animateMotion dur="8s" repeatCount="indefinite"
          path="M200,175 C80,80 320,80 200,175 C60,280 340,270 200,175" />
      </circle>
      <circle r="1.5" fill="#a855f7" opacity="0.5">
        <animateMotion dur="12s" repeatCount="indefinite"
          path="M200,175 C340,270 60,280 200,175 C320,80 80,80 200,175" />
      </circle>
    </svg>
  );
}

const meta = [
  { label: "10 Sections", color: "#3b82f6" },
  { label: "Interactive", color: "#22c55e" },
  { label: "Deep Dive", color: "#a855f7" },
];

export default function CoverSlide() {
  return (
    <HeroLayout>
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-blue/[0.03] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-purple/[0.04] blur-[100px] pointer-events-none" />

      {/* Main split layout */}
      <div className="w-full h-full flex items-center px-16 gap-8">
        {/* Left: Typography */}
        <div className="flex-1 flex flex-col gap-5">
          <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <span className="text-[11px] font-mono text-dim tracking-[0.3em] uppercase">
              Chapter 2 &middot; Engineering Disciplines
            </span>
          </div>

          <h1 className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <span className="block text-7xl font-extrabold tracking-tight leading-[1.05]">
              UI Agent
            </span>
            <span className="block text-7xl font-extrabold tracking-tight leading-[1.05] text-transparent bg-clip-text bg-gradient-to-r from-blue via-purple to-cyan">
              Systems
            </span>
          </h1>

          <p className="text-lg text-muted leading-relaxed max-w-md animate-fade-up"
            style={{ animationDelay: "0.4s" }}>
            The Bridge, Not the Destination
          </p>

          {/* Separator */}
          <div className="w-16 h-px bg-border animate-fade-in" style={{ animationDelay: "0.5s" }} />

          {/* Meta tags */}
          <div className="flex items-center gap-5 animate-fade-up" style={{ animationDelay: "0.6s" }}>
            {meta.map((m, i) => (
              <div key={m.label} className="flex items-center gap-2 animate-fade-in"
                style={{ animationDelay: `${0.7 + i * 0.1}s` }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} />
                <span className="text-xs font-mono text-dim">{m.label}</span>
              </div>
            ))}
          </div>

          {/* Press to begin */}
          <div className="mt-4 animate-fade-in" style={{ animationDelay: "1s" }}>
            <span className="text-[11px] font-mono text-dim/60">
              Press <kbd className="px-1.5 py-0.5 bg-surface border border-border rounded text-dim mx-1">Space</kbd> to begin
            </span>
          </div>
        </div>

        {/* Right: Constellation */}
        <div className="w-[420px] shrink-0 flex items-center justify-center animate-fade-in"
          style={{ animationDelay: "0.3s" }}>
          <AgentConstellation />
        </div>
      </div>
    </HeroLayout>
  );
}
