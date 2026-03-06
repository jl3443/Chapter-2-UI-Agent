"use client";

import { ReactNode } from "react";

/* ════ A · Hero (cover page) ════ */
export function HeroLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 dot-grid opacity-15" />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

/* ════ B · Split (diagram left, bullets right) ════ */
export function SplitLayout({ title, left, right }: { title: string; left: ReactNode; right: ReactNode }) {
  return (
    <div className="w-full h-full flex flex-col px-10 py-6 gap-4">
      <h2 className="text-3xl font-bold animate-fade-up">{title}</h2>
      <div className="flex-1 grid grid-cols-2 gap-5 min-h-0">
        <div className="rounded-xl border border-border bg-surface/50 overflow-hidden flex items-center justify-center p-4 animate-fade-in" style={{ animationDelay: "0.15s" }}>
          {left}
        </div>
        <div className="overflow-y-auto pr-2 flex flex-col gap-2 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          {right}
        </div>
      </div>
    </div>
  );
}

/* ════ C · Full Diagram (optional tabs on top) ════ */
export function FullLayout({
  title, subtitle, tabs, activeTab, onTab, children,
}: {
  title: string; subtitle?: string;
  tabs?: string[]; activeTab?: number; onTab?: (i: number) => void;
  children: ReactNode;
}) {
  return (
    <div className="w-full h-full flex flex-col px-10 py-6 gap-3">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold animate-fade-up">{title}</h2>
          {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
        </div>
        {tabs && (
          <div className="flex gap-1 bg-surface rounded-lg p-1 border border-border">
            {tabs.map((t, i) => (
              <button key={t} onClick={() => onTab?.(i)}
                className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${i === activeTab ? "bg-blue text-white" : "text-muted hover:text-foreground hover:bg-surface-hover"}`}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex-1 rounded-xl border border-border bg-surface/50 overflow-hidden min-h-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
        {children}
      </div>
    </div>
  );
}

/* ════ D · Compare (side-by-side) ════ */
export function CompareLayout({
  title, leftLabel, rightLabel, left, right, active, onToggle,
}: {
  title: string; leftLabel: string; rightLabel: string;
  left: ReactNode; right: ReactNode;
  active?: "left" | "right"; onToggle?: () => void;
}) {
  return (
    <div className="w-full h-full flex flex-col px-10 py-6 gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold animate-fade-up">{title}</h2>
        {onToggle && (
          <button onClick={onToggle} className="flex items-center gap-2 bg-surface border border-border rounded-full px-4 py-2 text-xs font-mono hover:bg-surface-hover transition-colors">
            <span className={active === "left" ? "text-blue" : "text-dim"}>{leftLabel}</span>
            <div className="w-8 h-4 bg-border rounded-full relative">
              <div className={`w-3 h-3 rounded-full bg-blue absolute top-0.5 transition-all duration-300 ${active === "right" ? "left-[18px]" : "left-0.5"}`} />
            </div>
            <span className={active === "right" ? "text-blue" : "text-dim"}>{rightLabel}</span>
          </button>
        )}
      </div>
      <div className="flex-1 grid grid-cols-2 gap-4 min-h-0">
        <div className={`rounded-xl border bg-surface/50 overflow-auto flex flex-col animate-fade-in ${active === "left" ? "border-blue" : "border-border"}`} style={{ animationDelay: "0.15s" }}>
          <div className={`px-4 py-2 text-xs font-mono border-b shrink-0 ${active === "left" ? "bg-blue/10 border-blue/30 text-blue" : "bg-surface border-border text-muted"}`}>
            {leftLabel}
          </div>
          <div className="flex-1 p-4">{left}</div>
        </div>
        <div className={`rounded-xl border bg-surface/50 overflow-auto flex flex-col animate-fade-in ${active === "right" ? "border-blue" : "border-border"}`} style={{ animationDelay: "0.2s" }}>
          <div className={`px-4 py-2 text-xs font-mono border-b shrink-0 ${active === "right" ? "bg-blue/10 border-blue/30 text-blue" : "bg-surface border-border text-muted"}`}>
            {rightLabel}
          </div>
          <div className="flex-1 p-4">{right}</div>
        </div>
      </div>
    </div>
  );
}

/* ════ E · Deep Dive (diagram top + tabbed panel bottom) ════ */
export function DeepDiveLayout({
  title, tabs, activeTab, onTab, diagram, children,
}: {
  title: string; tabs: string[]; activeTab: number; onTab: (i: number) => void;
  diagram: ReactNode; children: ReactNode;
}) {
  return (
    <div className="w-full h-full flex flex-col px-10 py-6 gap-3">
      <h2 className="text-3xl font-bold animate-fade-up">{title}</h2>
      <div className="h-[42%] rounded-xl border border-border bg-surface/50 overflow-hidden flex items-center justify-center shrink-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
        {diagram}
      </div>
      <div className="flex gap-1 bg-surface rounded-lg p-1 border border-border w-fit">
        {tabs.map((t, i) => (
          <button key={t} onClick={() => onTab(i)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${i === activeTab ? "bg-blue text-white" : "text-muted hover:text-foreground hover:bg-surface-hover"}`}>
            {t}
          </button>
        ))}
      </div>
      <div key={activeTab} className="flex-1 rounded-xl border border-border bg-surface/50 overflow-y-auto p-5 min-h-0 animate-fade-up" style={{ animationDelay: "0.05s" }}>
        {children}
      </div>
    </div>
  );
}

/* ════ F · Timeline (stages bar + detail panel) ════ */
export function TimelineLayout({
  title, stages, active, onSelect, children,
}: {
  title: string;
  stages: { label: string; color?: string }[];
  active: number; onSelect: (i: number) => void;
  children: ReactNode;
}) {
  return (
    <div className="w-full h-full flex flex-col px-10 py-6 gap-5">
      <h2 className="text-3xl font-bold animate-fade-up">{title}</h2>
      <div className="relative flex items-center justify-between px-6 animate-fade-in" style={{ animationDelay: "0.15s" }}>
        <div className="absolute left-6 right-6 top-1/2 h-px bg-border -translate-y-1/2" />
        <div className="absolute left-6 top-1/2 h-px bg-blue -translate-y-1/2 transition-all duration-500"
          style={{ width: stages.length > 1 ? `${(active / (stages.length - 1)) * 100}%` : 0 }} />
        {stages.map((s, i) => (
          <button key={s.label} onClick={() => onSelect(i)} className="relative z-10 flex flex-col items-center gap-2 group">
            <div className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${i <= active ? "border-blue bg-blue scale-110" : "border-border bg-background group-hover:border-border-light"}`} />
            <span className={`text-[11px] font-mono whitespace-nowrap transition-colors ${i === active ? "text-blue font-semibold" : "text-muted"}`}>{s.label}</span>
          </button>
        ))}
      </div>
      <div key={active} className="flex-1 rounded-xl border border-border bg-surface/50 overflow-y-auto p-5 min-h-0 animate-fade-up" style={{ animationDelay: "0.05s" }}>
        {children}
      </div>
    </div>
  );
}

/* ════ Reusable components ════ */
export function Bullet({ label, desc, color = "blue" }: { label: string; desc?: string; color?: string }) {
  return (
    <div className="flex gap-3 items-start">
      <div className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-${color} shrink-0`} />
      <div>
        <p className="text-sm font-semibold">{label}</p>
        {desc && <p className="text-xs text-muted mt-0.5 leading-relaxed">{desc}</p>}
      </div>
    </div>
  );
}

export function Card({ title, items, color = "blue", icon }: { title: string; items: string[]; color?: string; icon?: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-surface/80 p-4 hover:border-border-light transition-colors">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h4 className={`text-sm font-semibold text-${color}`}>{title}</h4>
      </div>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item} className="text-xs text-muted flex gap-2"><span className="text-dim">-</span>{item}</li>
        ))}
      </ul>
    </div>
  );
}
