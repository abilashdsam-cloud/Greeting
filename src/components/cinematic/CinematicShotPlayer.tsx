"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CinematicDemoConfig } from "@/data/cinematicManifest";
import { audioEngine } from "@/lib/audioEngine";
import { CinematicVideoShot } from "./CinematicVideoShot";

interface CinematicShotPlayerProps {
  demo: CinematicDemoConfig;
}

/**
 * Hybrid Cinematic 2.5D Multi-Shot Player:
 *  - Smooth multi-shot cross-dissolves (Wide -> Medium -> Close-Up -> OTS -> Reaction)
 *  - Subtle mouse/tilt depth-based parallax + gentle film camera drift
 *  - Interactive crimson velvet stage curtains when `requiresCurtainOpen` is true
 *  - Ambient animated water-fountain shimmer & window sunlight breathing overlays
 *  - Synchronized subtitles & Web Audio / Howler background music
 *  - Drop-in MP4/WebM support via `CinematicVideoShot`
 */
export function CinematicShotPlayer({ demo }: CinematicShotPlayerProps) {
  const [shotIdx, setShotIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [curtainOpen, setCurtainOpen] = useState(!demo.requiresCurtainOpen);
  const [muted, setMuted] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [progress, setProgress] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [activeVideoFallback, setActiveVideoFallback] = useState(false);

  // Reset cleanly whenever switching between Demo A, B, and C
  useEffect(() => {
    setShotIdx(0);
    setProgress(0);
    setIsPlaying(true);
    setCurtainOpen(!demo.requiresCurtainOpen);
    setActiveVideoFallback(false);
    setResetToken((t) => t + 1);
    audioEngine.playMood(demo.musicMood, true);
  }, [demo]);

  const currentShot = demo.shots[shotIdx];
  const isVideoDriven = Boolean(currentShot.videoSrc) && !activeVideoFallback;

  // Reset fallback flag when changing shots
  useEffect(() => {
    setActiveVideoFallback(false);
  }, [currentShot.id]);

  // Multi-shot automatic playback timer for image-only shots (video shots drive timeline directly)
  useEffect(() => {
    if (!isPlaying || !curtainOpen || isVideoDriven) return;
    const stepMs = 100;
    const totalMs = currentShot.durationSec * 1000;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + stepMs / totalMs;
        if (next >= 1) {
          setShotIdx((idx) => (idx + 1) % demo.shots.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [isPlaying, curtainOpen, isVideoDriven, currentShot.durationSec, demo.shots.length]);

  const handleToggleMute = () => {
    audioEngine.unlock();
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const handleOpenCurtain = () => {
    audioEngine.unlock();
    audioEngine.playEffect("curtain");
    audioEngine.playMood(demo.musicMood, true);
    setCurtainOpen(true);
    setShotIdx(0);
    setProgress(0);
  };

  const goShot = (idx: number) => {
    const safe = (idx + demo.shots.length) % demo.shots.length;
    setShotIdx(safe);
    setProgress(0);
    setResetToken((t) => t + 1);
    audioEngine.unlock();
  };

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#0c0a09]"
      onMouseMove={(e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        setParallax({ x: -nx * 14, y: -ny * 8 });
      }}
    >
      {/* Multi-shot cinematic viewport with cross-dissolves & depth parallax */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentShot.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <motion.div
            initial={{
              scale: currentShot.motion.scaleFrom,
              x: currentShot.motion.xFrom,
              y: currentShot.motion.yFrom,
            }}
            animate={{
              scale: currentShot.motion.scaleTo,
              x: currentShot.motion.xTo,
              y: currentShot.motion.yTo,
            }}
            transition={{
              duration: currentShot.durationSec + 0.8,
              ease: "easeInOut",
            }}
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              transition: "transform 0.35s ease-out",
            }}
            className="h-full w-full"
          >
            <CinematicVideoShot
              videoSrc={currentShot.videoSrc}
              posterSrc={currentShot.imageSrc}
              alt={currentShot.label}
              isPlaying={isPlaying && curtainOpen}
              resetToken={resetToken}
              onProgress={(p) => setProgress(p)}
              onEnded={() => {
                setProgress(0);
                setShotIdx((idx) => (idx + 1) % demo.shots.length);
              }}
              onFallback={() => setActiveVideoFallback(true)}
              className="h-full w-full object-cover"
            />
          </motion.div>

          {/* Subtle animated fountain shimmer aligned to the real Dharani fountain center */}
          {currentShot.overlayEffect === "fountainShimmer" && (
            <motion.div
              animate={{ opacity: [0.16, 0.34, 0.16], scale: [0.98, 1.03, 0.98] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 26% 18% at 50% 74%, rgba(220,250,255,0.42), rgba(110,210,240,0.14) 45%, transparent 72%)",
              }}
            />
          )}
          {currentShot.overlayEffect === "sunlightGlow" && (
            <motion.div
              animate={{ opacity: [0.12, 0.24, 0.12] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 48% 58% at 15% 18%, rgba(255,244,210,0.45), transparent 72%)",
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Subtle cinema edge vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 58%, rgba(8,6,5,0.45) 100%)",
        }}
      />

      {/* Interactive crimson velvet stage curtains for Demo C */}
      {demo.requiresCurtainOpen && (
        <>
          <motion.div
            initial={false}
            animate={{ x: curtainOpen ? "-100%" : "0%" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r-2 border-amber-film/30 shadow-2xl"
            style={{
              background:
                "repeating-linear-gradient(90deg, #5e111b 0px, #851d2b 26px, #4b0d16 52px)",
            }}
          />
          <motion.div
            initial={false}
            animate={{ x: curtainOpen ? "100%" : "0%" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l-2 border-amber-film/30 shadow-2xl"
            style={{
              background:
                "repeating-linear-gradient(90deg, #4b0d16 0px, #851d2b 26px, #5e111b 52px)",
            }}
          />

          <AnimatePresence>
            {!curtainOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className="fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
              >
                <div className="max-w-md rounded-3xl border border-amber-film/40 bg-black/65 px-8 py-7 backdrop-blur-md">
                  <p className="font-script text-3xl text-amber-film">
                    Do you remember your little angel performance?
                  </p>
                  <button
                    onClick={handleOpenCurtain}
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-film/70 bg-amber-deep/55 px-7 py-3 font-serif text-lg text-cinema-parchment transition hover:bg-amber-deep/85 hover:shadow-glow"
                  >
                    <Sparkles className="h-4 w-4 text-amber-film" />
                    <span>Open the Curtains</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Subtle cinema gradient along bottom edge so text stays readable WITHOUT hiding the fountain */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-44"
        style={{
          background:
            "linear-gradient(to top, rgba(8,6,5,0.82) 0%, rgba(8,6,5,0.38) 55%, transparent 100%)",
        }}
      />

      {/* Compact subtitle overlay positioned cleanly above playback bar — keeps fountain unobstructed */}
      <AnimatePresence mode="wait">
        {curtainOpen && currentShot.narration && (
          <motion.div
            key={`cap-${currentShot.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-6"
          >
            <div className="max-w-3xl text-center">
              <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-[0.26em] text-amber-film drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                {currentShot.shotType}
              </span>
              <p className="font-serif text-base leading-snug text-cinema-parchment drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xl">
                {currentShot.narration}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact playback & shot-timeline control bar */}
      <div className="fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-1.5 px-4">
        {/* Shot progress bar */}
        <div className="flex w-full max-w-xl gap-1.5">
          {demo.shots.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => goShot(idx)}
              aria-label={s.label}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full bg-amber-film transition-all duration-100"
                style={{
                  width: idx < shotIdx ? "100%" : idx === shotIdx ? `${Math.round(progress * 100)}%` : "0%",
                }}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 backdrop-blur-md">
          <button
            onClick={() => goShot(shotIdx - 1)}
            aria-label="Previous shot"
            className="p-1 text-white/80 hover:text-amber-film"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              audioEngine.unlock();
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="rounded-full border border-amber-film/45 bg-amber-deep/40 p-1.5 text-amber-film"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => goShot(shotIdx + 1)}
            aria-label="Next shot"
            className="p-1 text-white/80 hover:text-amber-film"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setShotIdx(0);
              setProgress(0);
              setResetToken((t) => t + 1);
              if (demo.requiresCurtainOpen) setCurtainOpen(false);
            }}
            aria-label="Replay demo"
            className="p-1 text-white/70 hover:text-amber-film"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <span className="mx-1 hidden text-[10px] uppercase tracking-[0.2em] text-white/65 sm:inline">
            {currentShot.label}
          </span>
          <button
            onClick={handleToggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            className="p-1 text-white/80 hover:text-amber-film"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
