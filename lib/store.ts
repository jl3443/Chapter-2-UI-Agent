import { create } from "zustand";

export interface SlideInfo {
  id: number;
  title: string;
  section: string;
  layout: "hero" | "split" | "full" | "compare" | "deepdive" | "timeline" | "custom";
}

export const SLIDES: SlideInfo[] = [
  { id: 0,  title: "UI Agent Systems",                  section: "Cover",           layout: "hero" },
  { id: 1,  title: "Perception & Action",               section: "Perception",      layout: "split" },
  { id: 2,  title: "State & Checkpoints",               section: "State",           layout: "split" },
  { id: 3,  title: "Read → Verify → Write",             section: "RVW",             layout: "split" },
  { id: 4,  title: "Deterministic First",               section: "Deterministic",   layout: "compare" },
  { id: 5,  title: "Error Handling & Recovery",          section: "Errors",          layout: "split" },
  { id: 6,  title: "Live Demo: Invoice Approval",       section: "Demo",            layout: "custom" },
  { id: 7,  title: "Security & Access Control",         section: "Security",        layout: "custom" },
  { id: 8,  title: "Evidence & Observability",           section: "Observability",   layout: "split" },
  { id: 9,  title: "Orchestration & Exit Strategy",     section: "Orchestration",   layout: "compare" },
];

interface SlideStore {
  current: number;
  direction: number;
  total: number;
  go: (i: number) => void;
  next: () => void;
  prev: () => void;
}

export const useSlides = create<SlideStore>((set, get) => ({
  current: 0,
  direction: 1,
  total: SLIDES.length,
  go: (i) => {
    const { current, total } = get();
    if (i >= 0 && i < total && i !== current) set({ current: i, direction: i > current ? 1 : -1 });
  },
  next: () => { const { current, total } = get(); if (current < total - 1) set({ current: current + 1, direction: 1 }); },
  prev: () => { const { current } = get(); if (current > 0) set({ current: current - 1, direction: -1 }); },
}));
