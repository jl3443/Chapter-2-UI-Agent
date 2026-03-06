"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { useSlides, SLIDES } from "@/lib/store";
import { ChevronLeft, ChevronRight } from "lucide-react";

import S00 from "@/components/slides/s00-cover";
import S01 from "@/components/slides/s01-perception-action";
import S02 from "@/components/slides/s02-state-checkpoints";
import S03 from "@/components/slides/s03-read-verify-write";
import S04 from "@/components/slides/s04-deterministic-first";
import S05 from "@/components/slides/s05-error-recovery";
import S06 from "@/components/slides/s06-live-demo";
import S07 from "@/components/slides/s07-security";
import S08 from "@/components/slides/s08-evidence";
import S09 from "@/components/slides/s09-orchestration";

const ALL = [S00, S01, S02, S03, S04, S05, S06, S07, S08, S09];

export default function SlideDeck() {
  const { current, direction, next, prev, go, total } = useSlides();
  const [mounted, setMounted] = useState(false);
  const [displaySlide, setDisplaySlide] = useState(0);
  const [animState, setAnimState] = useState<"idle" | "exit" | "enter">("idle");
  const initialHashRead = useRef(false);

  const onKey = useCallback((e: KeyboardEvent) => {
    if (animState !== "idle") return;
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  }, [next, prev, animState]);

  // Read hash on mount
  useEffect(() => {
    const h = parseInt(window.location.hash.replace("#", ""), 10);
    if (!isNaN(h) && h >= 0 && h < total) {
      go(h);
      setDisplaySlide(h);
    }
    initialHashRead.current = true;
    setMounted(true);
  }, [go, total]);

  useEffect(() => { window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [onKey]);

  // Sync hash
  useEffect(() => {
    if (initialHashRead.current) {
      window.history.replaceState(null, "", `#${current}`);
    }
  }, [current]);

  // Slide transitions
  const prevSlide = useRef(current);
  useEffect(() => {
    if (!mounted) return;
    if (current === prevSlide.current) return;

    setAnimState("exit");

    const exitTimer = setTimeout(() => {
      setDisplaySlide(current);
      setAnimState("enter");
      prevSlide.current = current;

      const enterTimer = setTimeout(() => {
        setAnimState("idle");
      }, 300);
      return () => clearTimeout(enterTimer);
    }, 200);

    return () => clearTimeout(exitTimer);
  }, [current, mounted]);

  const Slide = ALL[displaySlide];
  const info = SLIDES[current];

  if (!mounted) return null;

  let slideClass = "absolute inset-0 pt-11 pb-12 transition-all duration-200 ease-out";
  if (animState === "exit") {
    slideClass += direction > 0
      ? " -translate-x-[15%] opacity-0"
      : " translate-x-[15%] opacity-0";
  } else if (animState === "enter") {
    slideClass += " translate-x-0 opacity-100";
  } else {
    slideClass += " translate-x-0 opacity-100";
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background">
      {/* top bar */}
      <header className="absolute top-0 inset-x-0 z-50 flex items-center justify-between px-6 h-11 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
          <span className="text-[11px] font-mono text-muted tracking-widest uppercase">UI Agents</span>
        </div>
        <span className="text-sm font-medium text-muted">{info.section}</span>
        <span className="text-[11px] font-mono text-dim">{String(current).padStart(2, "0")} / {String(total - 1).padStart(2, "0")}</span>
      </header>

      {/* slide */}
      <div
        key={displaySlide}
        className={animState === "enter" ? "absolute inset-0 pt-11 pb-12 slide-enter" : slideClass}
        style={animState === "enter" ? { "--slide-dir": direction > 0 ? "1" : "-1" } as React.CSSProperties : undefined}
      >
        <Slide />
      </div>

      {/* nav arrows */}
      {current > 0 && (
        <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-surface/80 backdrop-blur-sm border border-border hover:bg-surface-hover transition-colors">
          <ChevronLeft className="w-4 h-4 text-muted" />
        </button>
      )}
      {current < total - 1 && (
        <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-surface/80 backdrop-blur-sm border border-border hover:bg-surface-hover transition-colors">
          <ChevronRight className="w-4 h-4 text-muted" />
        </button>
      )}

      {/* bottom dots */}
      <footer className="absolute bottom-0 inset-x-0 z-50 flex items-center justify-center gap-1.5 h-12 bg-background/80 backdrop-blur-sm border-t border-border">
        {SLIDES.map((s, i) => (
          <button key={s.id} onClick={() => go(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? "w-7 bg-blue" : "w-1.5 bg-border hover:bg-border-light"}`} />
        ))}
      </footer>

      {/* progress */}
      <div className="absolute bottom-0 left-0 z-[60] h-0.5 bg-blue/60 transition-all duration-500" style={{ width: `${(current / (total - 1)) * 100}%` }} />
    </div>
  );
}
