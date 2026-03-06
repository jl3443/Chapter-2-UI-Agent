"use client"

import { cn } from "@/lib/utils"

export interface LogEntry {
  time: string
  type: "navigate" | "read" | "verify" | "gate" | "evidence" | "write" | "complete" | "error"
  message: string
}

interface TerminalLogProps {
  entries: LogEntry[]
  visibleCount: number
  className?: string
}

const TYPE_CONFIG: Record<LogEntry["type"], { icon: string; label: string; cls: string }> = {
  navigate: { icon: "●", label: "NAVIGATE", cls: "text-blue-400" },
  read:     { icon: "●", label: "READ",     cls: "text-green-400" },
  verify:   { icon: "●", label: "VERIFY",   cls: "text-green-400" },
  gate:     { icon: "●", label: "GATE",     cls: "text-yellow-400" },
  evidence: { icon: "◉", label: "EVIDENCE", cls: "text-cyan-400" },
  write:    { icon: "●", label: "WRITE",    cls: "text-purple-400" },
  complete: { icon: "✓", label: "COMPLETE", cls: "text-green-400" },
  error:    { icon: "✗", label: "ERROR",    cls: "text-red-400" },
}

export function TerminalLog({ entries, visibleCount, className }: TerminalLogProps) {
  const visible = entries.slice(0, visibleCount)

  return (
    <div className={cn("rounded-lg overflow-hidden", className)} style={{ background: "oklch(0.15 0.005 75)" }}>
      <div className="flex items-center gap-1.5 px-3 py-1.5 border-b" style={{ borderColor: "oklch(0.25 0.005 75)" }}>
        <span className="w-2 h-2 rounded-full bg-red-500/70" />
        <span className="w-2 h-2 rounded-full bg-yellow-500/70" />
        <span className="w-2 h-2 rounded-full bg-green-500/70" />
        <span className="ml-2 font-mono text-[8px] tracking-widest uppercase" style={{ color: "oklch(0.50 0.005 75)" }}>
          execution log
        </span>
      </div>
      <div className="p-2.5 space-y-0.5 font-mono overflow-y-auto max-h-[280px]">
        {visible.map((entry, i) => {
          const cfg = TYPE_CONFIG[entry.type]
          return (
            <div key={i} className="stagger-item flex items-baseline gap-1.5 leading-relaxed" style={{ animationDelay: `${i * 0.06}s`, fontSize: "10px" }}>
              <span style={{ color: "oklch(0.45 0.005 75)", minWidth: "3.6rem" }}>{entry.time}</span>
              <span className="flex items-baseline gap-1 shrink-0" style={{ minWidth: "5.2rem" }}>
                <span className={cfg.cls} style={{ fontSize: "8px" }}>{cfg.icon}</span>
                <span className={cn("font-semibold tracking-wide", cfg.cls)}>{cfg.label}</span>
              </span>
              <span style={{ color: "oklch(0.75 0.005 75)" }}>{entry.message}</span>
            </div>
          )
        })}
        {visibleCount > 0 && (
          <div style={{ fontSize: "10px" }}>
            <span className="cursor-blink font-semibold" style={{ color: "oklch(0.55 0.005 75)", marginLeft: "9rem" }}>▌</span>
          </div>
        )}
      </div>
    </div>
  )
}
