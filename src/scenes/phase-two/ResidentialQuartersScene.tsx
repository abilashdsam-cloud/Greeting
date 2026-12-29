"use client";

import { useEffect, useRef } from "react";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { ResidentialQuarters } from "@/components/environments/ResidentialQuarters";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 18 — I Saw Your House
 * Boy visits Song's residential quarters with his father (stays outside, never enters).
 * Father points toward Song's house; boy notices the customizable birthday poster
 * displaying placeholder sister's name & birthday date.
 */
export default function ResidentialQuartersScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const posterFocused = useStoryStore((s) => s.interactions.quartersPosterFocused);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const ambiencePlayed = useRef(false);

  useEffect(() => {
    if (!ambiencePlayed.current && elapsed > 0.2) {
      ambiencePlayed.current = true;
      audioEngine.playEffect("outdoorAmbience");
    }
  }, [elapsed]);

  const closeToPoster = posterFocused || (elapsed >= 10.5 && elapsed < 17.5);

  let camPos: [number, number, number] = [0.6, 2.7, 9.8];
  let camTarget: [number, number, number] = [0, 1.5, -1.8];
  let fov = 44;

  if (elapsed < 4.5 && !posterFocused) {
    // 1. Wide establishing shot of the residential quarters
    camPos = [1.4, 2.9, 10.2];
    camTarget = [0, 1.5, -1.6];
    fov = 46;
  } else if (elapsed < 10.5 && !posterFocused) {
    // 2-5. Boy & father outside looking toward Song's house
    camPos = [-2.2, 1.75, 5.2];
    camTarget = [0.35, 1.45, -1.8];
    fov = 40;
  } else if (closeToPoster) {
    // 6-7. Slow push-in revealing close-up of the birthday poster
    camPos = [1.45, 1.88, 1.3];
    camTarget = [1.45, 1.85, -1.9];
    fov = 30;
  } else {
    // 8. Boy remembering the details warmly
    camPos = [-0.5, 1.48, 4.1];
    camTarget = [-0.85, 1.15, 2.2];
    fov = 35;
  }

  useCinematicCamera({ position: camPos, target: camTarget, fov, duration: 2.0, reducedMotion });

  return (
    <ResidentialQuarters
      onPosterClick={() => {
        audioEngine.playEffect("chime");
        updateInteraction("quartersPosterFocused", !posterFocused);
      }}
    >
      {/* Boy & father standing outside on the pathway (boy does NOT enter or meet Song) */}
      <StylizedCharacter
        id="father"
        position={[-1.75, 0, 2.3]}
        rotation={[0, 2.65, 0]}
        age="adult"
        outfit="parentShirt"
        pose={elapsed >= 4.5 && elapsed < 10 ? "pointing" : "idle"}
        expression="smiling"
        animOffset={0.4}
      />
      <StylizedCharacter
        id="boy"
        position={[-0.85, 0, 2.25]}
        rotation={[0, 2.55, 0]}
        age="std3"
        outfit="casualHome"
        pose="lookingAround"
        expression={closeToPoster ? "surprised" : "smiling"}
        animOffset={0.9}
      />
    </ResidentialQuarters>
  );
}
