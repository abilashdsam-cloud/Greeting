"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  PHASE3_ASSETS,
  type Phase3SceneConfig,
  type Phase3Shot,
} from "@/data/phaseThreeManifest";
import { PHASE4_ASSETS } from "@/data/phaseFourManifest";
import { PHASE5_ASSETS } from "@/data/phaseFiveManifest";
import { PHASE_FIVE_CONFIG } from "@/data/phaseFiveConfig";
import { PHASE_FOUR_CONFIG } from "@/data/phaseFourConfig";
import { PHASE_THREE_CONFIG } from "@/data/phaseThreeConfig";
import { audioEngine } from "@/lib/audioEngine";
import { BirthdayFireworks } from "./BirthdayFireworks";
import { CinematicVideoShot } from "./CinematicVideoShot";

interface Phase3PlayerProps {
  scene: Phase3SceneConfig;
  isLastScene: boolean;
  onNextScene: () => void;
  onPrevScene: () => void;
  hasPrevScene: boolean;
  /** Controlled externally if embedded inside the main StoryExperience timeline */
  compact?: boolean;
}

const TONE_FILTERS: Record<NonNullable<Phase3Shot["visualTone"]>, string> = {
  normal: "brightness(1) saturate(1)",
  warmMemory: "brightness(1.03) saturate(1.06) sepia(0.08)",
  coolDistant: "brightness(0.92) saturate(0.76) contrast(1.04)",
  dimEnding: "brightness(0.84) saturate(0.66) contrast(1.06)",
};

/**
 * Reusable Phase 3 hybrid cinematic shot player supporting:
 *  - MP4/WebM video clips via `CinematicVideoShot` with automatic static-image fallback
 *  - Graceful editorial storyboard card when an asset image is not yet generated
 *  - Asset preloading for the next shot
 *  - Per-shot music mood transitions & Scene 28 moment of silence
 *  - Scene 22 interactive "Next Memory" progression
 *  - Reduced-motion accessibility
 *  - Phase 3 fade-to-black ending card after Scene 28
 */
export function Phase3Player({
  scene,
  isLastScene,
  onNextScene,
  onPrevScene,
  hasPrevScene,
  compact = false,
}: Phase3PlayerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [shotIdx, setShotIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [showEndingCard, setShowEndingCard] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [videoFallback, setVideoFallback] = useState(false);

  const ALL_ASSETS = [...PHASE3_ASSETS, ...PHASE4_ASSETS, ...PHASE5_ASSETS];
  const shot = scene.shots[shotIdx] ?? scene.shots[0];
  const assetMeta = ALL_ASSETS.find((a) => a.id === shot.assetId);
  const hasImageFile = assetMeta?.imageStatus === "available" && !imgFailed[shot.id];
  const hasVideoFile = assetMeta?.videoStatus === "available" && Boolean(shot.videoSrc) && !videoFallback;

  // Reset cleanly on scene switch
  useEffect(() => {
    setShotIdx(0);
    setProgress(0);
    setIsPlaying(true);
    setShowEndingCard(false);
    setVideoFallback(false);
    setResetToken((t) => t + 1);
    audioEngine.playMood(scene.shots[0]?.musicMood ?? scene.musicMood, true);
  }, [scene]);

  // Trigger per-shot music transition & SFX cues
  useEffect(() => {
    setVideoFallback(false);
    if (showEndingCard) {
      if (scene.id === "scene-42") {
        audioEngine.unlock();
        audioEngine.playMood("birthdaySong", true);
      }
      return;
    }
    if (shot.musicMood) {
      audioEngine.playMood(shot.musicMood);
    }
    if (shot.sfx) {
      audioEngine.playEffect(shot.sfx);
    }
    // Preload upcoming shot image silently
    const nextShot = scene.shots[shotIdx + 1];
    if (nextShot && typeof window !== "undefined") {
      const nextAsset = PHASE3_ASSETS.find((a) => a.id === nextShot.assetId);
      if (nextAsset?.imageStatus === "available") {
        const img = new window.Image();
        img.src = nextShot.imageSrc;
      }
    }
  }, [shot, shotIdx, scene.shots, showEndingCard]);

  // Advance timeline automatically for non-video shots
  useEffect(() => {
    if (!isPlaying || showEndingCard || hasVideoFile) return;
    const stepMs = 100;
    const totalMs = shot.durationSec * 1000;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + stepMs / totalMs;
        if (next >= 1) {
          if (shotIdx < scene.shots.length - 1) {
            setShotIdx((i) => i + 1);
            return 0;
          }
          if (isLastScene) {
            setShowEndingCard(true);
            setIsPlaying(false);
            return 1;
          }
          onNextScene();
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [isPlaying, showEndingCard, hasVideoFile, shot.durationSec, shotIdx, scene.shots.length, isLastScene, onNextScene]);

  const advanceShot = () => {
    audioEngine.unlock();
    if (shotIdx < scene.shots.length - 1) {
      setShotIdx((i) => i + 1);
      setProgress(0);
      setResetToken((t) => t + 1);
    } else if (isLastScene) {
      setShowEndingCard(true);
      setIsPlaying(false);
    } else {
      onNextScene();
    }
  };

  const stepBackShot = () => {
    audioEngine.unlock();
    setShowEndingCard(false);
    if (shotIdx > 0) {
      setShotIdx((i) => i - 1);
      setProgress(0);
      setResetToken((t) => t + 1);
    } else if (hasPrevScene) {
      onPrevScene();
    }
  };

  const handleReplay = () => {
    audioEngine.unlock();
    setShowEndingCard(false);
    setShotIdx(0);
    setProgress(0);
    setIsPlaying(true);
    setResetToken((t) => t + 1);
    audioEngine.playMood(scene.shots[0]?.musicMood ?? scene.musicMood, true);
  };

  const handleToggleMute = () => {
    audioEngine.unlock();
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const toneFilter = TONE_FILTERS[shot.visualTone ?? "normal"];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a0807] text-cinema-parchment">
      {/* Main shot viewport */}
      <AnimatePresence mode="wait">
        {!showEndingCard && (
          <motion.div
            key={shot.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.85, ease: "easeInOut" }}
            style={{ filter: toneFilter }}
            className="absolute inset-0 transition-[filter] duration-1000"
          >
            {hasVideoFile ? (
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 1.0 }}
                animate={prefersReducedMotion ? undefined : { scale: 1.02 }}
                transition={{ duration: shot.durationSec, ease: "linear" }}
                className="h-full w-full"
              >
                <CinematicVideoShot
                  videoSrc={shot.videoSrc}
                  posterSrc={shot.imageSrc}
                  alt={shot.label}
                  isPlaying={isPlaying}
                  resetToken={resetToken}
                  onProgress={(p) => setProgress(p)}
                  onEnded={advanceShot}
                  onFallback={() => setVideoFallback(true)}
                  className="h-full w-full object-cover"
                />
              </motion.div>
            ) : hasImageFile ? (
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        scale: shot.motion.scaleFrom,
                        x: shot.motion.xFrom,
                        y: shot.motion.yFrom,
                      }
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: shot.motion.scaleTo,
                        x: shot.motion.xTo,
                        y: shot.motion.yTo,
                      }
                }
                transition={{ duration: shot.durationSec + 0.8, ease: "easeInOut" }}
                className="h-full w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.imageSrc}
                  alt={shot.label}
                  onError={() => setImgFailed((prev) => ({ ...prev, [shot.id]: true }))}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              </motion.div>
            ) : (
              /* Editorial Storyboard Card when shot image/video is pending generation */
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#171312] via-[#110e0d] to-[#090707] px-6 text-center">
                <div className="max-w-xl rounded-3xl border border-amber-film/20 bg-black/45 p-7 backdrop-blur-md">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-amber-film/30 bg-amber-deep/25">
                    <Film className="h-4 w-4 text-amber-film" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-amber-film/80">
                    Scene {scene.sceneNumber} • {shot.shotType} • Storyboard Slot
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-cinema-parchment sm:text-3xl">
                    {shot.label}
                  </h3>
                  {assetMeta && (
                    <p className="mt-3 text-xs leading-relaxed text-cinema-parchment/70">
                      {assetMeta.flowPrompt.environment}
                    </p>
                  )}
                  <p className="mt-3 font-mono text-[10px] text-amber-film/70">
                    Asset pending: {shot.assetId}.jpg / .mp4
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Soft cinematic vignette & bottom readability gradient */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background: shot.momentOfSilence
            ? "radial-gradient(ellipse at center, transparent 35%, rgba(6,5,5,0.72) 100%)"
            : "radial-gradient(ellipse at center, transparent 54%, rgba(6,5,5,0.52) 100%)",
        }}
      />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-44"
        style={{
          background:
            "linear-gradient(to top, rgba(8,6,5,0.88) 0%, rgba(8,6,5,0.42) 55%, transparent 100%)",
        }}
      />

      {/* Scene 22 interactive "Next Memory" button */}
      {!showEndingCard && scene.interactiveMode === "nextMemory" && (
        <div className="fixed inset-x-0 top-20 z-20 flex flex-col items-center gap-2 px-4 text-center">
          {shot.memoryTag && (
            <span className="rounded-full border border-amber-film/30 bg-black/55 px-4 py-1 text-[11px] tracking-wide text-amber-film/90 backdrop-blur-sm">
              {shot.memoryTag}
            </span>
          )}
          <button
            onClick={advanceShot}
            className="flex items-center gap-2 rounded-full border border-amber-film/60 bg-amber-deep/45 px-5 py-1.5 text-xs uppercase tracking-[0.18em] text-amber-film backdrop-blur-md transition hover:bg-amber-deep/75"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {shotIdx < scene.shots.length - 1 ? "Next Memory" : "Continue to Scene 23"}
            </span>
          </button>
        </div>
      )}

      {/* Dialogue & narration subtitles */}
      <AnimatePresence mode="wait">
        {!showEndingCard && (shot.dialogue || shot.narration) && (
          <motion.div
            key={`sub-${shot.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none fixed inset-x-0 bottom-[4.8rem] z-20 flex justify-center px-4 sm:bottom-20 sm:px-6"
          >
            <div className="max-w-2xl text-center">
              {shot.dialogue && (
                <p className="mb-1 font-sans text-xs font-medium text-amber-film drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:mb-1.5 sm:text-base">
                  {shot.speaker ? `${shot.speaker}: ` : ""}
                  <span className="text-cinema-parchment">{shot.dialogue}</span>
                </p>
              )}
              {shot.narration && (
                <p className="font-serif text-sm italic leading-snug text-cinema-parchment/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xl">
                  {shot.narration}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 3 Final Fade-to-Black Card after Scene 28 */}
      <AnimatePresence>
        {showEndingCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className={`fixed inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto px-4 py-8 text-center sm:px-6 ${
              scene.id === "scene-42" ? "text-white" : "bg-[#070606]/95 text-cinema-parchment"
            }`}
            style={
              scene.id === "scene-42"
                ? {
                    background:
                      "radial-gradient(ellipse 95% 85% at 50% 25%, #5b2166 0%, #31174d 38%, #1a1033 72%, #2c0f28 100%)",
                  }
                : undefined
            }
          >
            {/* Colorful animated fireworks bursting behind Happy Birthday Singarea */}
            {scene.id === "scene-42" && (
              <BirthdayFireworks enabled={!prefersReducedMotion} />
            )}

            {/* Floating golden musical notes drifting gently over the fireworks */}
            {scene.id === "scene-42" && !prefersReducedMotion && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {Array.from({ length: 14 }).map((_, i) => {
                  const noteChar = i % 2 === 0 ? "♫" : "♪";
                  const palette = ["#ffd166", "#ff6b9d", "#5eead4", "#fde047", "#c084fc"];
                  const color = palette[i % palette.length];
                  return (
                    <motion.span
                      key={i}
                      initial={{
                        opacity: 0,
                        y: "104vh",
                        x: `${(i * 7.2 + (i % 3) * 4) % 95}vw`,
                        rotate: -12 + (i % 5) * 6,
                      }}
                      animate={{
                        opacity: [0, 0.9, 0.7, 0],
                        y: "-10vh",
                        rotate: 16 - (i % 5) * 6,
                      }}
                      transition={{
                        duration: 7 + (i % 4) * 1.4,
                        delay: (i % 7) * 0.5,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                      className="absolute select-none font-serif text-2xl sm:text-3xl drop-shadow-[0_0_12px_rgba(255,255,255,0.65)]"
                      style={{ color }}
                    >
                      {noteChar}
                    </motion.span>
                  );
                })}
              </div>
            )}

            {scene.id === "scene-42" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex max-w-2xl flex-col items-center rounded-[1.75rem] border border-white/25 bg-[#1b0f30]/50 px-5 py-6 shadow-[0_20px_80px_rgba(255,107,157,0.32)] backdrop-blur-md sm:rounded-[2rem] sm:px-12 sm:py-10"
              >
                {/* Live singing equalizer badge */}
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.7 }}
                  className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ffd166]/45 bg-white/10 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#ffd166] shadow-sm sm:text-[11px]"
                >
                  <Music className="h-3.5 w-3.5" />
                  <span>A Song For You • {PHASE_FIVE_CONFIG.ending.badge}</span>
                  {!prefersReducedMotion && (
                    <span className="ml-0.5 flex items-end gap-0.5" aria-hidden>
                      {[0.1, 0.3, 0.2].map((d, idx) => (
                        <motion.span
                          key={idx}
                          animate={{ height: ["5px", "13px", "6px"] }}
                          transition={{
                            duration: 0.85,
                            delay: d,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="w-[3px] rounded-full bg-[#ff6b9d]"
                        />
                      ))}
                    </span>
                  )}
                </motion.div>

                {/* Radiant firework-lit Happy Birthday Singarea title */}
                <motion.h2
                  initial={{ opacity: 0, scale: 0.86, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-gradient-to-r from-[#ffd166] via-[#ff9f9f] to-[#5eead4] bg-clip-text font-script text-4xl leading-tight text-transparent drop-shadow-[0_0_26px_rgba(255,209,102,0.75)] sm:text-7xl"
                >
                  {PHASE_FIVE_CONFIG.ending.title}
                </motion.h2>

                <motion.div
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.7 }}
                  className="my-4 h-[2px] w-32 rounded-full bg-gradient-to-r from-[#5eead4] via-[#ffd166] to-[#ff6b9d]"
                />

                {/* Meaningful quote message */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.15, duration: 0.85 }}
                  className="max-w-xl font-serif text-sm italic leading-relaxed text-white/95 sm:text-lg"
                >
                  {PHASE_FIVE_CONFIG.ending.quote}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.65, duration: 0.85 }}
                  className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-[#ffe5a3] sm:text-base"
                >
                  {PHASE_FIVE_CONFIG.ending.line1}
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2.1, duration: 0.85 }}
                  className="mt-1.5 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base"
                >
                  {PHASE_FIVE_CONFIG.ending.line2}
                </motion.p>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.6, duration: 0.85 }}
                  className="mt-4 font-script text-2xl text-[#ff8fb1] sm:text-3xl"
                >
                  {PHASE_FIVE_CONFIG.ending.signature}
                </motion.p>
              </motion.div>
            ) : (
              <>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.9 }}
                  className="font-serif text-3xl tracking-wide text-cinema-parchment sm:text-5xl"
                >
                  {scene.id === "scene-34"
                    ? PHASE_FOUR_CONFIG.ending.line1
                    : PHASE_THREE_CONFIG.ending.line1}
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0, duration: 0.9 }}
                  className="mt-4 max-w-xl font-serif text-lg leading-relaxed text-amber-film sm:text-2xl"
                >
                  {scene.id === "scene-34"
                    ? PHASE_FOUR_CONFIG.ending.line2
                    : PHASE_THREE_CONFIG.ending.line2}
                </motion.p>
              </>
            )}

            <button
              onClick={handleReplay}
              className={`relative z-10 mt-6 flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-medium uppercase tracking-[0.2em] shadow-md transition ${
                scene.id === "scene-42"
                  ? "border border-[#ffd166]/55 bg-white/15 text-[#ffd166] backdrop-blur-md hover:bg-white/25"
                  : "border border-amber-film/50 bg-amber-deep/35 text-amber-film hover:bg-amber-deep/65"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay Scene {scene.sceneNumber}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact playback & shot-timeline controls (hidden when compact inside main player) */}
      {!compact && (
        <div className="fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-1.5 px-4">
          <div className="flex w-full max-w-xl gap-1.5">
            {scene.shots.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  setShowEndingCard(false);
                  setShotIdx(idx);
                  setProgress(0);
                  setResetToken((t) => t + 1);
                }}
                aria-label={s.label}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
              >
                <div
                  className="h-full bg-amber-film transition-all duration-100"
                  style={{
                    width:
                      idx < shotIdx || showEndingCard
                        ? "100%"
                        : idx === shotIdx
                        ? `${Math.round(progress * 100)}%`
                        : "0%",
                  }}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 backdrop-blur-md">
            <button
              onClick={stepBackShot}
              disabled={shotIdx === 0 && !hasPrevScene && !showEndingCard}
              aria-label="Previous shot or scene"
              className="p-1 text-white/80 hover:text-amber-film disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                audioEngine.unlock();
                if (showEndingCard) {
                  handleReplay();
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="rounded-full border border-amber-film/45 bg-amber-deep/40 p-1.5 text-amber-film"
            >
              {isPlaying && !showEndingCard ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              onClick={advanceShot}
              aria-label="Next shot or scene"
              className="p-1 text-white/80 hover:text-amber-film"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={handleReplay}
              aria-label="Replay scene"
              className="p-1 text-white/70 hover:text-amber-film"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <span className="mx-1 hidden text-[10px] uppercase tracking-[0.2em] text-white/65 sm:inline">
              {shot.label}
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
      )}
    </div>
  );
}
