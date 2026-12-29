"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HybridStoryBackdrop } from "@/components/cinematic/HybridStoryBackdrop";
import { Phase3Player } from "@/components/cinematic/Phase3Player";
import { SubtitleOverlay } from "@/components/cinematic/SubtitleOverlay";
import { InteractiveNotebookOverlay } from "@/components/interactions/InteractiveNotebookOverlay";
import { SceneInteractionPrompt } from "@/components/interactions/SceneInteractionPrompt";
import { CinemaControls } from "@/components/navigation/CinemaControls";
import { OpeningOverlay } from "@/components/ui/OpeningOverlay";
import { HYBRID_STORY_MEDIA } from "@/data/hybridStoryMedia";
import { PHASE4_SCENES } from "@/data/phaseFourManifest";
import { PHASE5_SCENES } from "@/data/phaseFiveManifest";
import { PHASE3_SCENES } from "@/data/phaseThreeManifest";
import { useAudio } from "@/hooks/useAudio";
import { useSceneProgress } from "@/hooks/useSceneProgress";
import { useStoryStore } from "@/store/useStoryStore";

export function StoryExperience() {
  const currentSceneId = useStoryStore((s) => s.currentSceneId);
  const isPlaying = useStoryStore((s) => s.isPlaying);
  const isTransitioning = useStoryStore((s) => s.isTransitioning);
  const reducedMotion = useStoryStore((s) => s.reducedMotion);
  const hydrateFromStorage = useStoryStore((s) => s.hydrateFromStorage);
  const togglePlaying = useStoryStore((s) => s.togglePlaying);
  const nextScene = useStoryStore((s) => s.nextScene);
  const prevScene = useStoryStore((s) => s.prevScene);
  const toggleMute = useStoryStore((s) => s.toggleMute);
  const toggleSubtitles = useStoryStore((s) => s.toggleSubtitles);
  const interactions = useStoryStore((s) => s.interactions);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);

  useAudio();
  const { scene, elapsed, progress, activeLine } = useSceneProgress();

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  // Keyboard shortcuts for comfortable cinematic viewing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlaying();
      } else if (e.code === "ArrowRight") {
        nextScene();
      } else if (e.code === "ArrowLeft") {
        prevScene();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key.toLowerCase() === "s") {
        toggleSubtitles();
      } else if (e.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlaying, nextScene, prevScene, toggleMute, toggleSubtitles]);

  const activePhase3Scene =
    [...PHASE3_SCENES, ...PHASE4_SCENES, ...PHASE5_SCENES].find(
      (s) => s.id === currentSceneId
    ) ?? null;
  const hybridShots = HYBRID_STORY_MEDIA[currentSceneId] ?? HYBRID_STORY_MEDIA.opening!;
  const colorFilter = `brightness(${scene.colorGrade.brightness}) saturate(${scene.colorGrade.saturation})`;

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-cinema-void">
      {/* Phase 3–5 Hybrid Cinematic Scenes (Scenes 21–40) */}
      {activePhase3Scene ? (
        <Phase3Player
          scene={activePhase3Scene}
          isLastScene={activePhase3Scene.id === "scene-42"}
          hasPrevScene
          onNextScene={nextScene}
          onPrevScene={prevScene}
          compact
        />
      ) : (
        /* Opening + Phases 1–2 rendered with the new animated MP4 videos & cinematic images */
        <HybridStoryBackdrop
          sceneId={currentSceneId}
          shots={hybridShots}
          isPlaying={isPlaying}
          reducedMotion={reducedMotion}
          colorFilter={colorFilter}
        />
      )}

      {/* Subtle cinema film grain & nostalgic vignette */}
      <div className="cinema-vignette fixed inset-0 z-10" />
      <div className="film-grain fixed inset-0 z-10" />

      {/* Smooth cinematic fade-to-black scene transitions */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none fixed inset-0 z-40 bg-cinema-void"
          />
        )}
      </AnimatePresence>

      {/* Opening Splash Overlay */}
      {currentSceneId === "opening" && <OpeningOverlay />}

      {/* Interactive scene prompts */}
      {currentSceneId !== "opening" && <SceneInteractionPrompt />}

      {/* Interactive Notebooks for Scenes 14, 15, and 17 */}
      <AnimatePresence>
        {currentSceneId === "scene-14" && interactions.bestFriendNotebookOpen && (
          <InteractiveNotebookOverlay
            key="nb-bestfriends"
            variant="bestFriends"
            page={interactions.bestFriendPage}
            onPageChange={(p) => updateInteraction("bestFriendPage", p)}
            onClose={() => updateInteraction("bestFriendNotebookOpen", false)}
          />
        )}
        {currentSceneId === "scene-15" && interactions.monitorNotebookOpen && (
          <InteractiveNotebookOverlay
            key="nb-monitor"
            variant="monitor"
            page={0}
            onPageChange={() => {}}
            onClose={() => updateInteraction("monitorNotebookOpen", false)}
          />
        )}
        {currentSceneId === "scene-17" && interactions.mathsNotebookOpen && (
          <InteractiveNotebookOverlay
            key="nb-maths"
            variant="maths"
            page={interactions.mathsPage}
            onPageChange={(p) => updateInteraction("mathsPage", p)}
            onClose={() => updateInteraction("mathsNotebookOpen", false)}
          />
        )}
      </AnimatePresence>

      {/* Soft label distinguishing Scene 19's imagined courtyard glimpse from real memory */}
      {currentSceneId === "scene-19" && (interactions.showDreamSequence || (elapsed >= 14.8 && elapsed < 18.8)) && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2 rounded-full border border-amber-film/40 bg-cinema-void/55 px-4 py-1 text-[10px] uppercase tracking-[0.26em] text-amber-film/90 backdrop-blur-sm">
          Imagined Moment • What Could Have Been
        </div>
      )}

      {/* Subtitles & intertitle cards (Phase 3 player renders its own per-shot subtitles) */}
      {currentSceneId !== "opening" && !activePhase3Scene && (
        <SubtitleOverlay activeLine={activeLine} />
      )}

      {/* Minimal playback & chapter navigation controls */}
      <CinemaControls progress={progress} />
    </main>
  );
}
