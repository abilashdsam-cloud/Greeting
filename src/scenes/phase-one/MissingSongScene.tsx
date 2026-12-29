"use client";

import { useEffect, useRef } from "react";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { HomeLivingRoom } from "@/components/environments/HomeLivingRoom";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { SchoolExteriorAndCorridor } from "@/components/environments/SchoolExteriorAndCorridor";
import { SchoolBus } from "@/components/environments/SchoolProps";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 07 — The First Day Without You (Second Standard, Day One)
 * 9-shot emotional sequence gradually transitioning colour grading from warm morning
 * to muted, wistful cool tones:
 * Shots 1-2: Bus arrives, boy steps down excitedly.
 * Shot 3: Runs through corridor.
 * Shots 4-6: Enters classroom, scans empty benches, checks the doorway.
 * Shot 7: Asks a girl classmate about Song.
 * Shots 8-9: Later at home with his father, learns Song has gone to her native place.
 */
export default function MissingSongScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const playedBus = useRef(false);
  useEffect(() => {
    if (!playedBus.current && elapsed > 0.2) {
      playedBus.current = true;
      audioEngine.playEffect("schoolBus");
    }
  }, [elapsed]);

  const stage =
    elapsed < 5.2
      ? "bus"
      : elapsed < 8.4
      ? "corridor"
      : elapsed < 20.8
      ? "classroom"
      : "home";

  const camPos: [number, number, number] =
    stage === "bus"
      ? [2.6, 2.1, 8.8 - elapsed * 0.45]
      : stage === "corridor"
      ? [-2.8, 1.65, 3.6]
      : stage === "classroom"
      ? elapsed < 13.5
        ? [-0.8, 1.72, -2.55]
        : elapsed < 16.8
        ? [1.8, 1.65, -0.4] // Glance toward doorway
        : [-0.95, 1.52, -1.9] // Asking girl classmate
      : [0.3, 1.55, 2.6];

  const camTarget: [number, number, number] =
    stage === "bus"
      ? [-0.5, 1.25, 0.8]
      : stage === "corridor"
      ? [0.4, 1.15, -0.5]
      : stage === "classroom"
      ? elapsed < 13.5
        ? [0, 0.98, 0.34]
        : elapsed < 16.8
        ? [6.4, 1.38, -2.5]
        : [0.85, 1.02, 0.34]
      : [0, 1.05, -1.5];

  useCinematicCamera({
    position: camPos,
    target: camTarget,
    fov: 40,
    duration: 1.8,
    reducedMotion,
  });

  if (stage === "bus") {
    const busX = Math.max(-2.5, 3.2 - elapsed * 1.4);
    const gotOff = elapsed > 2.8;
    return (
      <SchoolExteriorAndCorridor mode="exterior" mood="morning">
        <SchoolBus position={[busX, 0, 2.8]} rotation={[0, Math.PI, 0]} />
        {gotOff && (
          <StylizedCharacter
            id="boy"
            position={[-0.6, 0, 1.2 - (elapsed - 2.8) * 0.8]}
            rotation={[0, Math.PI, 0]}
            age="std2"
            pose="running"
            expression="smiling"
            hasBag
          />
        )}
      </SchoolExteriorAndCorridor>
    );
  }

  if (stage === "corridor") {
    const x = -2.2 + (elapsed - 5.2) * 1.35;
    return (
      <SchoolExteriorAndCorridor mode="corridor" mood="warm">
        <StylizedCharacter
          id="boy"
          position={[x, 0, 0.3]}
          rotation={[0, Math.PI / 2, 0]}
          age="std2"
          pose="running"
          expression="smiling"
          hasBag
        />
      </SchoolExteriorAndCorridor>
    );
  }

  if (stage === "classroom") {
    const askingClassmate = elapsed >= 16.8;
    return (
      <SchoolClassroom
        boardTitle="Second Standard"
        boardSubtitle="Welcome Back"
        boardDate="June 2010"
        mood={elapsed < 12.5 ? "warm" : "melancholy"}
        ageStage="std2"
        populated
        reserveCenterBench
        showTeacher
      >
        <StylizedCharacter
          id="boy"
          position={askingClassmate ? [0.1, 0, -0.9] : [-0.4, 0, -0.95]}
          rotation={[0, askingClassmate ? 0.45 : elapsed > 13.5 ? Math.PI * 0.4 : 0.2, 0]}
          age="std2"
          pose={askingClassmate ? "talking" : "lookingAround"}
          expression={askingClassmate ? "sad" : "neutral"}
          hasBag
        />
        {/* Girl classmate he asks — gently doesn't know */}
        <StylizedCharacter
          id="introGirl"
          position={[0.98, 0.08, 0.35]}
          rotation={[0, Math.PI + 0.3, 0]}
          age="std2"
          pose="sitting"
          expression={askingClassmate ? "sad" : "neutral"}
          animOffset={1.1}
        />
        <StylizedCharacter
          id="otherBoy"
          position={[-0.98, 0.08, 0.35]}
          rotation={[0, Math.PI, 0]}
          age="std2"
          pose="sitting"
          expression="neutral"
          animOffset={1.8}
        />
      </SchoolClassroom>
    );
  }

  return (
    <HomeLivingRoom mood="melancholy">
      <StylizedCharacter
        id="boy"
        position={[-0.35, 0, -1.25]}
        rotation={[0, 0.35, 0]}
        age="std2"
        outfit="casualHome"
        pose="idle"
        expression="sad"
        animOffset={0.3}
      />
      <StylizedCharacter
        id="father"
        position={[0.65, 0, -1.45]}
        rotation={[0, -0.45, 0]}
        age="adult"
        outfit="parentShirt"
        pose="talking"
        expression="sad"
        animOffset={0.9}
      />
    </HomeLivingRoom>
  );
}
