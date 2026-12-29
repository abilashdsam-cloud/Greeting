"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { SCENES, getSceneIndex } from "@/data/scenes";
import { STORY_CONFIG } from "@/data/story";
import { useStoryStore } from "@/store/useStoryStore";

export function CinemaControls({ progress }: { progress: number }) {
  const currentSceneId = useStoryStore((s) => s.currentSceneId);
  const isPlaying = useStoryStore((s) => s.isPlaying);
  const togglePlaying = useStoryStore((s) => s.togglePlaying);
  const prevScene = useStoryStore((s) => s.prevScene);
  const nextScene = useStoryStore((s) => s.nextScene);
  const replayScene = useStoryStore((s) => s.replayScene);
  const goToScene = useStoryStore((s) => s.goToScene);
  const subtitlesEnabled = useStoryStore((s) => s.subtitlesEnabled);
  const toggleSubtitles = useStoryStore((s) => s.toggleSubtitles);
  const musicMuted = useStoryStore((s) => s.musicMuted);
  const toggleMute = useStoryStore((s) => s.toggleMute);
  const volume = useStoryStore((s) => s.volume);
  const setVolume = useStoryStore((s) => s.setVolume);
  const chaptersOpen = useStoryStore((s) => s.chaptersOpen);
  const setChaptersOpen = useStoryStore((s) => s.setChaptersOpen);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  if (currentSceneId === "opening") return null;

  const idx = getSceneIndex(currentSceneId);
  const scene = SCENES[idx];

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <>
      {/* Minimal top-left scene title badge (safe width on narrow phones) */}
      <div className="pointer-events-none fixed left-3.5 top-4 z-20 flex max-w-[66vw] flex-col gap-0.5 sm:left-5 sm:top-5 sm:max-w-md">
        <span className="truncate text-[10px] uppercase tracking-[0.24em] text-amber-film/90 drop-shadow">
          {scene.era} • {scene.sceneNumber} / {SCENES.length - 1}
        </span>
        <span className="truncate font-serif text-base tracking-wide text-cinema-parchment/95 drop-shadow sm:text-xl">
          {scene.title}
        </span>
      </div>

      {/* Top-right compact chapters & fullscreen triggers */}
      <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
        <button
          onClick={() => setChaptersOpen(!chaptersOpen)}
          aria-label="Open chapters"
          className="flex items-center gap-1.5 rounded-full border border-cinema-parchment/15 bg-cinema-void/55 px-3.5 py-2 text-[11px] uppercase tracking-[0.2em] text-cinema-parchment/85 backdrop-blur-md transition hover:border-amber-film/50 hover:text-amber-film"
        >
          <List className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Chapters</span>
        </button>
        <button
          onClick={handleFullscreen}
          aria-label="Toggle fullscreen"
          className="rounded-full border border-cinema-parchment/15 bg-cinema-void/55 p-2 text-cinema-parchment/80 backdrop-blur-md transition hover:border-amber-film/50 hover:text-amber-film"
        >
          {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Minimal bottom cinematic playback bar with mobile safe-area inset */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-3 pt-1 sm:bottom-4"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {/* Hairline scene progress bar */}
        <div className="mb-2 h-[2px] w-full max-w-2xl overflow-hidden rounded-full bg-cinema-parchment/15">
          <div
            className="h-full bg-amber-film transition-all duration-150"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        <div className="flex w-full max-w-2xl items-center justify-between gap-2 rounded-full border border-cinema-parchment/15 bg-cinema-void/70 px-3 py-1.5 backdrop-blur-md sm:px-5 sm:py-2">
          {/* Playback controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={prevScene}
              disabled={idx <= 0}
              aria-label="Previous scene"
              className="rounded-full p-1.5 text-cinema-parchment/80 transition hover:text-amber-film disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={togglePlaying}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="rounded-full border border-amber-film/40 bg-amber-deep/35 p-2 text-amber-film transition hover:bg-amber-deep/65"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={nextScene}
              disabled={idx >= SCENES.length - 1}
              aria-label="Next scene"
              className="rounded-full p-1.5 text-cinema-parchment/80 transition hover:text-amber-film disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={replayScene}
              aria-label="Replay current scene"
              className="rounded-full p-1.5 text-cinema-parchment/70 transition hover:text-amber-film"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Center timeline label */}
          <span className="hidden truncate text-[11px] uppercase tracking-[0.2em] text-cinema-parchment/60 md:inline">
            {scene.timelineLabel}
          </span>

          {/* Audio, subtitles & quality */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              onClick={toggleSubtitles}
              aria-label="Toggle subtitles"
              className={`rounded-full p-1.5 transition ${
                subtitlesEnabled ? "text-amber-film" : "text-cinema-parchment/45 hover:text-cinema-parchment/80"
              }`}
            >
              <Subtitles className="h-4 w-4" />
            </button>

            <button
              onClick={toggleMute}
              aria-label={musicMuted ? "Unmute music" : "Mute music"}
              className="rounded-full p-1.5 text-cinema-parchment/80 transition hover:text-amber-film"
            >
              {musicMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="hidden h-1 w-16 cursor-pointer accent-[#f5c47b] sm:block"
            />
          </div>
        </div>
      </div>

      {/* Slide-over chapter navigation drawer */}
      <AnimatePresence>
        {chaptersOpen && (
          <motion.div
            initial={{ opacity: 0, x: 320 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 320 }}
            transition={{ duration: 0.32, ease: "easeOut" }}
            className="fixed inset-y-0 right-0 z-40 flex w-80 max-w-[90vw] flex-col border-l border-amber-film/20 bg-cinema-charcoal/95 p-5 backdrop-blur-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-cinema-parchment/10 pb-3">
              <div>
                <h2 className="font-serif text-xl text-cinema-parchment">{STORY_CONFIG.title}</h2>
                <p className="text-[10px] uppercase tracking-[0.22em] text-amber-film/80">
                  {STORY_CONFIG.phaseLabel}
                </p>
              </div>
              <button
                onClick={() => setChaptersOpen(false)}
                aria-label="Close chapters"
                className="rounded-full p-1.5 text-cinema-parchment/60 hover:text-amber-film"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="story-scroll flex-1 space-y-1.5 overflow-y-auto pr-1">
              {SCENES.map((s) => {
                const active = s.id === currentSceneId;
                return (
                  <button
                    key={s.id}
                    onClick={() => goToScene(s.id, true)}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? "border border-amber-film/45 bg-amber-deep/30 text-cinema-parchment"
                        : "border border-transparent text-cinema-parchment/70 hover:bg-cinema-parchment/5 hover:text-cinema-parchment"
                    }`}
                  >
                    <span className="mt-0.5 font-serif text-sm text-amber-film/80">{s.sceneNumber}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base leading-tight">{s.title}</p>
                      <p className="truncate text-[11px] text-cinema-parchment/50">{s.timelineLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
