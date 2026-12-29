"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { HybridMediaShot } from "@/data/hybridStoryMedia";
import { CinematicVideoShot } from "./CinematicVideoShot";

interface HybridStoryBackdropProps {
  sceneId: string;
  shots: HybridMediaShot[];
  isPlaying: boolean;
  reducedMotion: boolean;
  colorFilter: string;
}

/**
 * Full-bleed hybrid cinematic backdrop that replaces the old low-poly 3D canvas:
 * plays real MP4 animated clips (`demoB_02_trio_medium.mp4`, `demoC_01_wide_stage.mp4`)
 * and smooth multi-shot 2.5D animated keyframes for the rest of the story.
 */
export function HybridStoryBackdrop({
  sceneId,
  shots,
  isPlaying,
  reducedMotion,
  colorFilter,
}: HybridStoryBackdropProps) {
  const [shotIdx, setShotIdx] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [videoFallback, setVideoFallback] = useState(false);

  // Reset shot index cleanly on scene changes
  useEffect(() => {
    setShotIdx(0);
    setVideoFallback(false);
  }, [sceneId]);

  const currentShot = shots[shotIdx] ?? shots[0];
  const isVideoDriven = Boolean(currentShot.videoSrc) && !videoFallback;

  // Cycle automatically between shots on multi-shot image sequences
  useEffect(() => {
    setVideoFallback(false);
    if (!isPlaying || shots.length <= 1 || isVideoDriven) return;
    const id = window.setTimeout(() => {
      setShotIdx((prev) => (prev + 1) % shots.length);
    }, currentShot.durationSec * 1000);
    return () => window.clearTimeout(id);
  }, [isPlaying, shots.length, isVideoDriven, currentShot.durationSec, shotIdx]);

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#0c0a09] transition-[filter] duration-1000"
      style={{ filter: colorFilter }}
      onMouseMove={(e) => {
        if (reducedMotion) return;
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        setParallax({ x: -nx * 12, y: -ny * 7 });
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentShot.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.2 : 0.9, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <motion.div
            initial={
              reducedMotion
                ? false
                : {
                    scale: currentShot.motion.scaleFrom,
                    x: currentShot.motion.xFrom,
                    y: currentShot.motion.yFrom,
                  }
            }
            animate={
              reducedMotion
                ? undefined
                : {
                    scale: currentShot.motion.scaleTo,
                    x: currentShot.motion.xTo,
                    y: currentShot.motion.yTo,
                  }
            }
            transition={{ duration: currentShot.durationSec + 1.0, ease: "easeInOut" }}
            style={{
              transform: reducedMotion
                ? undefined
                : `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              transition: "transform 0.35s ease-out",
            }}
            className="h-full w-full"
          >
            <CinematicVideoShot
              videoSrc={currentShot.videoSrc}
              posterSrc={currentShot.imageSrc}
              alt={currentShot.id}
              isPlaying={isPlaying}
              onEnded={
                shots.length > 1
                  ? () => setShotIdx((prev) => (prev + 1) % shots.length)
                  : undefined
              }
              onFallback={() => setVideoFallback(true)}
              className="h-full w-full object-cover"
            />
          </motion.div>

          {/* Subtle ambient lighting effects matching /cinematic-demo */}
          {!reducedMotion && currentShot.overlayEffect === "fountainShimmer" && (
            <motion.div
              animate={{ opacity: [0.16, 0.32, 0.16], scale: [0.98, 1.03, 0.98] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 26% 18% at 50% 74%, rgba(220,250,255,0.42), rgba(110,210,240,0.14) 45%, transparent 72%)",
              }}
            />
          )}
          {!reducedMotion && currentShot.overlayEffect === "sunlightGlow" && (
            <motion.div
              animate={{ opacity: [0.12, 0.24, 0.12] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 48% 58% at 15% 18%, rgba(255,244,210,0.42), transparent 72%)",
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom edge darkening for clean subtitle legibility */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44"
        style={{
          background:
            "linear-gradient(to top, rgba(8,6,5,0.82) 0%, rgba(8,6,5,0.36) 55%, transparent 100%)",
        }}
      />
    </div>
  );
}
