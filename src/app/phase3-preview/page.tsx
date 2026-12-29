"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Clock, FileText, List, X } from "lucide-react";
import { Phase3Player } from "@/components/cinematic/Phase3Player";
import { PHASE3_ASSETS, PHASE3_SCENES } from "@/data/phaseThreeManifest";

/**
 * Dedicated Phase 3 Preview Route (`/phase3-preview`):
 *  - Independent testing for Scenes 21–28 ("So Close, Yet So Far")
 *  - Scene chapter drawer & keyboard navigation
 *  - Live 21-asset status & Google Flow image-to-video prompt inspector
 */
export default function Phase3PreviewPage() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [promptsOpen, setPromptsOpen] = useState(false);

  const scene = PHASE3_SCENES[sceneIdx];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "ArrowRight") setSceneIdx((i) => Math.min(PHASE3_SCENES.length - 1, i + 1));
      if (e.code === "ArrowLeft") setSceneIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sceneAssets = PHASE3_ASSETS.filter((a) => a.sceneId === scene.id);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0a0807] text-cinema-parchment">
      <Phase3Player
        scene={scene}
        isLastScene={sceneIdx === PHASE3_SCENES.length - 1}
        hasPrevScene={sceneIdx > 0}
        onNextScene={() => setSceneIdx((i) => Math.min(PHASE3_SCENES.length - 1, i + 1))}
        onPrevScene={() => setSceneIdx((i) => Math.max(0, i - 1))}
      />

      {/* Top-left back link & scene identity */}
      <div className="fixed left-4 top-4 z-30 flex flex-wrap items-center gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3.5 py-2 text-xs backdrop-blur-md transition hover:border-amber-film hover:text-amber-film"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Full Film</span>
        </Link>
        <div className="rounded-full border border-white/15 bg-black/55 px-4 py-1.5 backdrop-blur-md">
          <span className="block text-[9px] uppercase tracking-[0.26em] text-amber-film/85">
            Phase 3 • {scene.era} • Scene {scene.sceneNumber} / 28
          </span>
          <span className="font-serif text-sm tracking-wide text-cinema-parchment sm:text-base">
            {scene.title}
          </span>
        </div>
      </div>

      {/* Top-right Chapters & Google Flow Prompts toggles */}
      <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
        <button
          onClick={() => {
            setPromptsOpen((v) => !v);
            setChaptersOpen(false);
          }}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-white/85 backdrop-blur-md hover:border-amber-film hover:text-amber-film"
        >
          <FileText className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Flow Prompts</span>
        </button>
        <button
          onClick={() => {
            setChaptersOpen((v) => !v);
            setPromptsOpen(false);
          }}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-white/85 backdrop-blur-md hover:border-amber-film hover:text-amber-film"
        >
          <List className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Scenes 21–28</span>
        </button>
      </div>

      {/* Scene drawer */}
      <AnimatePresence>
        {chaptersOpen && (
          <motion.div
            initial={{ opacity: 0, x: 320 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 320 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-y-0 right-0 z-40 flex w-80 max-w-[90vw] flex-col border-l border-amber-film/20 bg-cinema-charcoal/95 p-5 backdrop-blur-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-serif text-xl">So Close, Yet So Far</h2>
                <p className="text-[10px] uppercase tracking-[0.22em] text-amber-film/80">
                  Phase 3 • Scenes 21–28
                </p>
              </div>
              <button onClick={() => setChaptersOpen(false)} className="text-white/60 hover:text-amber-film">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="story-scroll flex-1 space-y-1.5 overflow-y-auto pr-1">
              {PHASE3_SCENES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSceneIdx(idx);
                    setChaptersOpen(false);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    idx === sceneIdx
                      ? "border border-amber-film/45 bg-amber-deep/30 text-cinema-parchment"
                      : "border border-transparent text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="mt-0.5 font-serif text-sm text-amber-film/85">{s.sceneNumber}</span>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base leading-tight">{s.title}</p>
                    <p className="truncate text-[11px] text-white/50">{s.era}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Asset status & Google Flow prompt inspector */}
      <AnimatePresence>
        {promptsOpen && (
          <motion.div
            initial={{ opacity: 0, x: 360 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 360 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-y-0 right-0 z-40 flex w-96 max-w-[92vw] flex-col border-l border-amber-film/20 bg-cinema-charcoal/95 p-5 backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-serif text-lg text-amber-film">
                  Google Flow Prompts • Scene {scene.sceneNumber}
                </h2>
                <p className="text-[11px] text-white/60">{scene.ageNote}</p>
              </div>
              <button onClick={() => setPromptsOpen(false)} className="text-white/60 hover:text-amber-film">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="story-scroll flex-1 space-y-3 overflow-y-auto pr-1 text-[11px] leading-relaxed">
              {sceneAssets.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-white/10 bg-black/40 p-3 text-white/80"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-amber-film">{a.id}</span>
                    <span className="text-[10px] text-white/55">{a.durationSec}s • {a.aspectRatio}</span>
                  </div>
                  <p className="mt-1 font-medium text-white/95">{a.description}</p>
                  <div className="mt-2 flex gap-3 text-[10px]">
                    <span className={`flex items-center gap-1 ${a.imageStatus === "available" ? "text-emerald-300" : "text-white/50"}`}>
                      {a.imageStatus === "available" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      IMG: {a.imageStatus}
                    </span>
                    <span className={`flex items-center gap-1 ${a.videoStatus === "available" ? "text-emerald-300" : "text-white/50"}`}>
                      {a.videoStatus === "available" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      MP4: {a.videoStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-white/70"><strong>Action:</strong> {a.flowPrompt.action}</p>
                  <p className="mt-1 text-white/70"><strong>Expression:</strong> {a.flowPrompt.expression}</p>
                  <p className="mt-1 text-white/70"><strong>Camera:</strong> {a.flowPrompt.cameraMovement}</p>
                  <p className="mt-1 text-white/60"><strong>Avoid:</strong> {a.flowPrompt.negativeInstructions}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
