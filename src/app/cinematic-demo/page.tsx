"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Film, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CinematicShotPlayer } from "@/components/cinematic/CinematicShotPlayer";
import { CINEMATIC_DEMOS, ORIGINAL_VIDEO_REFERENCES } from "@/data/cinematicManifest";

type DemoId = "demoA" | "demoB" | "demoC";

/**
 * Hybrid Cinematic 2.5D + Video Quality Checkpoint (`/cinematic-demo`).
 * Demonstrates multi-shot storytelling, camera direction, interactive curtains,
 * audio, and exact Dharani school / uniform / seating continuity across
 * Demos A, B, and C — while keeping the real-time 3D film intact at `/`.
 */
export default function CinematicDemoPage() {
  const [activeId, setActiveId] = useState<DemoId>("demoA");
  const [infoOpen, setInfoOpen] = useState(false);
  const demo = CINEMATIC_DEMOS[activeId];

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0c0a09] text-white">
      <CinematicShotPlayer demo={demo} />

      {/* Top-left navigation & title */}
      <div className="fixed left-4 top-4 z-30 flex flex-wrap items-center gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3.5 py-2 text-xs backdrop-blur-md transition hover:border-amber-film hover:text-amber-film"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Full Story</span>
        </Link>
        <div className="rounded-full border border-white/15 bg-black/55 px-4 py-2 text-xs text-white/90 backdrop-blur-md">
          <span className="font-serif text-sm tracking-wide text-amber-film">{demo.title}</span>
          <span className="mx-2 text-white/30">•</span>
          <span className="text-[11px] text-white/75">{demo.subtitle}</span>
        </div>
      </div>

      {/* Top-right Demo Switcher + Reference Info */}
      <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
        <div className="flex items-center rounded-full border border-white/15 bg-black/60 p-1 backdrop-blur-md">
          {(["demoA", "demoB", "demoC"] as DemoId[]).map((id, i) => (
            <button
              key={id}
              onClick={() => setActiveId(id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                activeId === id
                  ? "bg-amber-film text-[#16100a]"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Demo {["A", "B", "C"][i]}
            </button>
          ))}
        </div>
        <button
          onClick={() => setInfoOpen((v) => !v)}
          aria-label="Asset & reference notes"
          className="rounded-full border border-white/15 bg-black/60 p-2 text-white/80 backdrop-blur-md hover:border-amber-film hover:text-amber-film"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>

      {/* Honest limitation & original reference video drawer */}
      <AnimatePresence>
        {infoOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed right-4 top-16 z-40 w-80 max-w-[90vw] rounded-2xl border border-amber-film/30 bg-black/85 p-4 text-xs leading-relaxed text-white/85 backdrop-blur-xl"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-serif text-sm text-amber-film">
                <Film className="h-3.5 w-3.5" />
                Hybrid Cinematic Architecture
              </span>
              <button onClick={() => setInfoOpen(false)} className="text-white/60 hover:text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-white/75">{demo.note}</p>
            <div className="mt-3 border-t border-white/10 pt-2.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-amber-film/85">
                Original YouTube Reference Slots
              </p>
              <ul className="mt-1.5 space-y-1.5 text-[11px] text-white/70">
                {ORIGINAL_VIDEO_REFERENCES.map((ref) => (
                  <li key={ref.id}>
                    <strong className="text-white/90">{ref.label}</strong>
                    <br />
                    <span>{ref.resolutionNote}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
