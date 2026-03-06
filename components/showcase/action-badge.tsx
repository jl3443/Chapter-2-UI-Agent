"use client"

import { cn } from "@/lib/utils"

interface ActionBadgeProps {
  type: "click" | "type" | "scroll" | "navigate" | "read" | "verify" | "wait" | "select"
  size?: "sm" | "md"
  className?: string
}

const STYLES: Record<ActionBadgeProps["type"], { bg: string; text: string }> = {
  click:    { bg: "#6ba3d620", text: "#6ba3d6" },
  type:     { bg: "#5bb98c20", text: "#5bb98c" },
  scroll:   { bg: "#8b8fa020", text: "#8b8fa0" },
  navigate: { bg: "#8b7ec820", text: "#8b7ec8" },
  read:     { bg: "#4fb8a620", text: "#4fb8a6" },
  verify:   { bg: "#4fb8d620", text: "#4fb8d6" },
  wait:     { bg: "#c8983c20", text: "#c8983c" },
  select:   { bg: "#d4915c20", text: "#d4915c" },
}

export function ActionBadge({ type, size = "sm", className }: ActionBadgeProps) {
  const s = STYLES[type]
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-mono font-semibold uppercase tracking-wide",
        size === "sm" ? "text-[7px] px-1.5 py-0.5" : "text-[8px] px-2 py-0.5",
        className,
      )}
      style={{ background: s.bg, color: s.text }}
    >
      {type}
    </span>
  )
}
