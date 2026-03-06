"use client"

import { cn } from "@/lib/utils"

interface ConfidenceMeterProps {
  value: number
  threshold: number
  label?: string
  className?: string
}

function fillColor(v: number, t: number) {
  if (v >= t) return "#5bb98c"
  if (v >= t - 10) return "#c8983c"
  return "#e06060"
}

export function ConfidenceMeter({ value, threshold, label, className }: ConfidenceMeterProps) {
  const v = Math.min(100, Math.max(0, value))
  const t = Math.min(100, Math.max(0, threshold))
  const color = fillColor(v, t)

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-center justify-between">
        {label && <span className="font-mono text-[9px] uppercase tracking-wide" style={{ color: "oklch(0.55 0.005 75)" }}>{label}</span>}
        <span className="font-mono text-[10px] font-semibold ml-auto" style={{ color }}>{v}%</span>
      </div>
      <div className="relative h-2 rounded-full">
        <div className="absolute inset-0 rounded-full" style={{ background: "oklch(0.90 0.003 75)" }} />
        <div className="fill-animate absolute left-0 top-0 h-full rounded-full" style={{ width: `${v}%`, background: color }} />
        <div className="absolute top-0" style={{ left: `${t}%`, transform: "translateX(-50%)" }}>
          <div className="w-px h-4 -mt-1" style={{ background: "repeating-linear-gradient(to bottom, oklch(0.50 0 0) 0px, oklch(0.50 0 0) 2px, transparent 2px, transparent 4px)" }} />
          <div className="absolute font-mono text-[7px] whitespace-nowrap" style={{ color: "oklch(0.55 0.005 75)", bottom: "calc(100% + 1px)", left: "50%", transform: "translateX(-50%)" }}>{t}%</div>
        </div>
      </div>
    </div>
  )
}
