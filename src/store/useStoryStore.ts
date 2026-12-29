"use client";

import { create } from "zustand";
import { SCENE_ORDER, getSceneById, getSceneIndex } from "@/data/scenes";
import type { QualityLevel } from "@/types/scene";
import type { SceneId } from "@/types/story";

const STORAGE_KEY = "song-story-last-scene";

interface SceneInteractions {
  benchTapped: boolean;
  snackBoxOpened: boolean;
  snacksShared: boolean;
  curtainOpened: boolean;
  yogaBatchChoice: "none" | "original" | "song";
  annualDayStep: 0 | 1 | 2 | 3; // 0: home crying, 1: pleading, 2: permission/friend's family, 3: at venue
  songFound: boolean;
  sectionChoice: "none" | "A" | "B";
  // Phase 2 interactions
  bestFriendNotebookOpen: boolean;
  bestFriendPage: number;
  monitorNotebookOpen: boolean;
  peacemakerStep: 0 | 1 | 2 | 3;
  mathsNotebookOpen: boolean;
  mathsPage: number;
  quartersPosterFocused: boolean;
  showDreamSequence: boolean;
}

const DEFAULT_INTERACTIONS: SceneInteractions = {
  benchTapped: false,
  snackBoxOpened: false,
  snacksShared: false,
  curtainOpened: false,
  yogaBatchChoice: "none",
  annualDayStep: 0,
  songFound: false,
  sectionChoice: "none",
  bestFriendNotebookOpen: false,
  bestFriendPage: 0,
  monitorNotebookOpen: false,
  peacemakerStep: 0,
  mathsNotebookOpen: false,
  mathsPage: 0,
  quartersPosterFocused: false,
  showDreamSequence: false,
};

interface StoryState {
  currentSceneId: SceneId;
  hasStarted: boolean;
  isPlaying: boolean;
  isTransitioning: boolean;
  elapsed: number;
  subtitlesEnabled: boolean;
  musicMuted: boolean;
  volume: number;
  audioUnlocked: boolean;
  chaptersOpen: boolean;
  quality: QualityLevel;
  reducedMotion: boolean;
  lastSavedSceneId: SceneId | null;
  interactions: SceneInteractions;

  // Actions
  beginStory: () => void;
  goToScene: (sceneId: SceneId, autoPlay?: boolean) => void;
  nextScene: () => void;
  prevScene: () => void;
  replayScene: () => void;
  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  tickElapsed: (delta: number) => void;
  setElapsed: (sec: number) => void;
  setSubtitlesEnabled: (enabled: boolean) => void;
  toggleSubtitles: () => void;
  toggleMute: () => void;
  setVolume: (vol: number) => void;
  unlockAudio: () => void;
  setChaptersOpen: (open: boolean) => void;
  setQuality: (quality: QualityLevel) => void;
  setReducedMotion: (reduced: boolean) => void;
  hydrateFromStorage: () => void;
  updateInteraction: <K extends keyof SceneInteractions>(
    key: K,
    value: SceneInteractions[K]
  ) => void;
  resetInteractions: () => void;
}

function saveLastScene(sceneId: SceneId) {
  if (typeof window === "undefined") return;
  if (sceneId === "opening") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, sceneId);
  } catch {
    // ignore storage errors
  }
}

export const useStoryStore = create<StoryState>((set, get) => ({
  currentSceneId: "opening",
  hasStarted: false,
  isPlaying: true,
  isTransitioning: false,
  elapsed: 0,
  subtitlesEnabled: true,
  musicMuted: false,
  volume: 0.65,
  audioUnlocked: false,
  chaptersOpen: false,
  quality: "balanced",
  reducedMotion: false,
  lastSavedSceneId: null,
  interactions: { ...DEFAULT_INTERACTIONS },

  beginStory: () => {
    set({
      hasStarted: true,
      audioUnlocked: true,
      isTransitioning: true,
      isPlaying: true,
    });
    window.setTimeout(() => {
      saveLastScene("scene-01");
      set({
        currentSceneId: "scene-01",
        elapsed: 0,
        lastSavedSceneId: "scene-01",
      });
      window.setTimeout(() => {
        set({ isTransitioning: false });
      }, 650);
    }, 1500);
  },

  goToScene: (sceneId, autoPlay = true) => {
    if (get().currentSceneId === sceneId && sceneId !== "opening") {
      set({ elapsed: 0, isPlaying: autoPlay, chaptersOpen: false });
      return;
    }
    set({ isTransitioning: true, chaptersOpen: false });
    window.setTimeout(() => {
      saveLastScene(sceneId);
      set({
        currentSceneId: sceneId,
        hasStarted: sceneId !== "opening",
        elapsed: 0,
        isPlaying: autoPlay,
        lastSavedSceneId: sceneId === "opening" ? get().lastSavedSceneId : sceneId,
      });
      window.setTimeout(() => {
        set({ isTransitioning: false });
      }, 500);
    }, 420);
  },

  nextScene: () => {
    const idx = getSceneIndex(get().currentSceneId);
    if (idx < SCENE_ORDER.length - 1) {
      get().goToScene(SCENE_ORDER[idx + 1], true);
    }
  },

  prevScene: () => {
    const idx = getSceneIndex(get().currentSceneId);
    if (idx > 0) {
      get().goToScene(SCENE_ORDER[idx - 1], true);
    }
  },

  replayScene: () => {
    const id = get().currentSceneId;
    const partial: Partial<SceneInteractions> = {};
    if (id === "scene-01") partial.benchTapped = false;
    if (id === "scene-02") {
      partial.snackBoxOpened = false;
      partial.snacksShared = false;
    }
    if (id === "scene-03") partial.curtainOpened = false;
    if (id === "scene-05") partial.yogaBatchChoice = "none";
    if (id === "scene-06") partial.annualDayStep = 0;
    if (id === "scene-09") partial.songFound = false;
    if (id === "scene-10") partial.sectionChoice = "none";
    if (id === "scene-14") {
      partial.bestFriendNotebookOpen = false;
      partial.bestFriendPage = 0;
    }
    if (id === "scene-15") partial.monitorNotebookOpen = false;
    if (id === "scene-16") partial.peacemakerStep = 0;
    if (id === "scene-17") {
      partial.mathsNotebookOpen = false;
      partial.mathsPage = 0;
    }
    if (id === "scene-18") partial.quartersPosterFocused = false;
    if (id === "scene-19") partial.showDreamSequence = false;

    set((state) => ({
      elapsed: 0,
      isPlaying: true,
      interactions: { ...state.interactions, ...partial },
    }));
  },

  setPlaying: (playing) => set({ isPlaying: playing }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),

  tickElapsed: (delta) => {
    const { isPlaying, isTransitioning, currentSceneId, elapsed } = get();
    if (!isPlaying || isTransitioning) return;
    if (currentSceneId === "opening") {
      set({ elapsed: elapsed + delta });
      return;
    }
    const def = getSceneById(currentSceneId);
    const next = Math.min(elapsed + delta, def.durationSec + 1.5);
    set({ elapsed: next });
  },

  setElapsed: (sec) => set({ elapsed: sec }),
  setSubtitlesEnabled: (enabled) => set({ subtitlesEnabled: enabled }),
  toggleSubtitles: () => set((s) => ({ subtitlesEnabled: !s.subtitlesEnabled })),
  toggleMute: () => set((s) => ({ musicMuted: !s.musicMuted })),
  setVolume: (vol) => set({ volume: Math.max(0, Math.min(1, vol)) }),
  unlockAudio: () => set({ audioUnlocked: true }),
  setChaptersOpen: (open) => set({ chaptersOpen: open }),
  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),

  hydrateFromStorage: () => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as SceneId | null;
      if (saved && saved !== "opening" && SCENE_ORDER.includes(saved)) {
        set({ lastSavedSceneId: saved });
      }
      const prefersReduced = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) {
        set({ reducedMotion: true });
      }
      // Adaptive quality heuristic for mobile GPUs
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isMobile) {
        set({ quality: "low" });
      }
    } catch {
      // ignore
    }
  },

  updateInteraction: (key, value) =>
    set((state) => ({
      interactions: { ...state.interactions, [key]: value },
    })),

  resetInteractions: () => set({ interactions: { ...DEFAULT_INTERACTIONS } }),
}));
