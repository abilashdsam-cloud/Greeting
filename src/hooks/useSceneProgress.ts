"use client";

import { useEffect } from "react";
import { getSceneById } from "@/data/scenes";
import { useStoryStore } from "@/store/useStoryStore";

export function useSceneProgress() {
  const currentSceneId = useStoryStore((s) => s.currentSceneId);
  const elapsed = useStoryStore((s) => s.elapsed);
  const isPlaying = useStoryStore((s) => s.isPlaying);
  const tickElapsed = useStoryStore((s) => s.tickElapsed);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (isPlaying) {
        tickElapsed(dt);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, tickElapsed]);

  const scene = getSceneById(currentSceneId);
  const progress = Math.max(0, Math.min(1, elapsed / Math.max(1, scene.durationSec)));
  const activeLine = scene.lines.find((l) => elapsed >= l.startSec && elapsed <= l.endSec) ?? null;

  return { scene, elapsed, progress, activeLine };
}
