"use client";

import { useEffect } from "react";
import { getSceneById } from "@/data/scenes";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";

export function useAudio() {
  const currentSceneId = useStoryStore((s) => s.currentSceneId);
  const audioUnlocked = useStoryStore((s) => s.audioUnlocked);
  const musicMuted = useStoryStore((s) => s.musicMuted);
  const volume = useStoryStore((s) => s.volume);
  const annualDayStep = useStoryStore((s) => s.interactions.annualDayStep);

  useEffect(() => {
    if (audioUnlocked) {
      audioEngine.unlock();
    }
  }, [audioUnlocked]);

  useEffect(() => {
    audioEngine.setMuted(musicMuted);
  }, [musicMuted]);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    const def = getSceneById(currentSceneId);
    const mood =
      currentSceneId === "scene-06" && annualDayStep >= 3
        ? "annualCelebration"
        : def.musicMood;
    audioEngine.playMood(mood);
  }, [currentSceneId, annualDayStep, audioUnlocked]);
}
