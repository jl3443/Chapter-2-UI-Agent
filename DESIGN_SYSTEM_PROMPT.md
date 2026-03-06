# Design System Prompt — UI Agent Systems Slides (Chapter 2)

Use this prompt to recreate or extend slides in this project. Copy-paste to any LLM.

---

## Tech Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Geist fonts (Sans + Mono). No Framer Motion — all animations are pure CSS `@keyframes`. State management via Zustand. Interactive diagrams via custom `WorkflowDiagram` SVG engine.

## Dark Theme Color Palette

```
Background:    #0a0a0b
Surface/Card:  #141417
Surface Hover: #1c1c21
Border:        #2a2a30
Border Light:  #3a3a42
Text Muted:    #8b8b95
Text Dim:      #5a5a65
Text Primary:  #e8e8ed

Accent Blue:   #3b82f6
Accent Green:  #22c55e
Accent Orange: #f59e0b
Accent Red:    #ef4444
Accent Purple: #a855f7
Accent Cyan:   #06b6d4
```

## Typography

- **Titles**: `text-3xl font-bold` (Geist Sans)
- **Subtitles**: `text-sm text-muted` or `text-lg text-muted`
- **Labels/Tags**: `text-[11px] font-mono text-dim tracking-widest uppercase`
- **Body text**: `text-xs text-muted` or `text-sm text-muted`
- **Code/Mono**: `font-mono` (Geist Mono) for all technical labels, node names, tag pills

## 6 Layout Templates

1. **HeroLayout** — Full-screen centered content, used for Cover. `flex items-center justify-center`. Background dot-grid overlay.
2. **SplitLayout** — Left diagram (50%) + right bullets (50%). Title spans full width top. Used for Perception, State, RVW.
3. **FullLayout** — Full-width content area with tab bar. Title + subtitle at top, tabs top-right. Used for Deterministic, Security.
4. **CompareLayout** — Side-by-side comparison. Two columns with a toggle switch. Used for Orchestration.
5. **DeepDiveLayout** — Top diagram (40%) + bottom tabbed detail (60%). Used for Error Recovery, Evidence.
6. **TimelineLayout** — Horizontal timeline bar at top + content below. Clickable stage nodes. Used for Live Demo.

## Card & Bullet Components

- **Bullet**: Colored dot (`w-1.5 h-1.5 rounded-full`) + bold label + muted description. Colors: blue/green/orange/red/purple/cyan.
- **Card**: Rounded border card (`rounded-lg border border-border bg-surface/80 p-3`) with colored title and dash-prefixed items list.

## WorkflowDiagram Engine

Reusable SVG diagram component (`components/showcase/workflow-diagram.tsx`):
- Accepts `nodes`, `edges`, `zones` as props
- Node categories: `reasoning` (green), `tool` (purple), `memory` (cyan), `io` (gray), `decision` (blue), `data` (orange)
- Shapes: `rect` (default), `circle`, `diamond`
- Edge routing: `h-first` (horizontal then vertical) or `v-first` (vertical then horizontal)
- Active chain step-through with `activeChain` + `activeStep` props
- Click-to-select with `onNodeClick` + `activeNodeId`
- Zone backgrounds with colored dashed borders and labels
- Dark theme: `#141417` node fill, colored borders, `#3a3a42` default edges, `#3b82f6` active edges

## SVG Diagrams (Cover Constellation)

Inline `<svg>` for the cover constellation with:
- `viewBox="0 0 400 360"` for responsive scaling
- Dark fill: `#141417` for node circles
- Colored strokes matching accent palette
- Dashed lines: `strokeDasharray="4 4"` for connections
- Text: `fontFamily="var(--font-mono)"`, colored to match node
- `radialGradient` halos for glow effects
- `<animateMotion>` for orbiting particles

## CSS Animations (No Framer Motion)

Three entrance animations with staggered `animationDelay`:

```css
/* Slide up + fade in */
.animate-fade-up {
  opacity: 0;
  animation: fade-up 0.5s ease-out forwards;
}
/* Simple fade in */
.animate-fade-in {
  opacity: 0;
  animation: fade-in 0.4s ease-out forwards;
}
/* Scale up + fade in (with bounce) */
.animate-scale-in {
  opacity: 0;
  animation: scale-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}
```

Stagger pattern: base delay + `i * 0.06s` per item. Example:
```tsx
style={{ animationDelay: `${0.2 + i * 0.06}s` }}
```

## Slide Transitions

Pure CSS. On navigate: current slide fades out with `opacity-0 + translateX(±15%)` over 200ms, then new slide enters via `slide-enter` keyframe (opacity 0→1, translateX 8%→0) over 300ms.

## Tab Interaction Pattern

Tabs are horizontal buttons at the top-right of FullLayout or bottom of DeepDiveLayout:
```tsx
<button className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all
  ${active ? "bg-blue text-white" : "text-muted hover:text-foreground hover:bg-surface-hover"}`}>
```

## Visual Style Rules

1. **Always dark background** — never white or light surfaces
2. **Glow effects** — subtle `blur-[100px]` divs with `bg-blue/[0.03]` for ambient light
3. **Scrollbar**: thin 5px, `#2a2a30` thumb on transparent track
4. **Borders**: always `border-border` (#2a2a30), hover to `border-border-light`
5. **No images** — all visuals are inline SVG, WorkflowDiagram, or CSS
6. **Color coding**: each concept/category gets a consistent accent color throughout
7. **Spacing**: `px-10 py-6` for slide content, `gap-3` to `gap-5` between elements
8. **Navigation**: top bar (h-11) + bottom dots (h-12) + side arrows, all with `z-50`
9. **Interactive diagrams**: Auto-cycling highlights (2s interval), click-to-select with 6-8s timeout to resume auto
10. **Detail panels**: Right-side panels (35-40% width) show contextual detail for selected nodes

## Slide Inventory (10 slides)

| # | File | Layout | Topic |
|---|------|--------|-------|
| 00 | s00-cover.tsx | HeroLayout | Cover — UI Agent Systems |
| 01 | s01-perception-action.tsx | Custom | Perception & Action |
| 02 | s02-state-checkpoints.tsx | Custom | State Awareness & Checkpoints |
| 03 | s03-read-verify-write.tsx | Custom | Read-Verify-Write Pattern |
| 04 | s04-deterministic-first.tsx | Custom | Deterministic First, Agentic at Edges |
| 05 | s05-error-recovery.tsx | Custom | Error Recovery & Self-Healing |
| 06 | s06-live-demo.tsx | Custom | Live Demo: Invoice Approval |
| 07 | s07-security.tsx | Custom | Security & Access Control |
| 08 | s08-evidence.tsx | Custom | Evidence & Observability |
| 09 | s09-orchestration.tsx | Custom | Orchestration & Exit Strategy |
