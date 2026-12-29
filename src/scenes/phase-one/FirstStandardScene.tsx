"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { SteelTiffinBox } from "@/components/environments/SchoolProps";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 04 — Another Year Together (First Standard)
 * Reuses the classroom environment updated for 1st Standard with slightly older age progression.
 */
export default function FirstStandardScene({ elapsed, reducedMotion }: SceneComponentProps) {
  useCinematicCamera({
    position: [Math.sin(elapsed * 0.25) * 1.4, 1.68, -2.55],
    target: [0, 1.04, 0.55],
    fov: 42,
    duration: 2.0,
    reducedMotion,
  });

  return (
    <SchoolClassroom
      boardTitle="First Standard"
      boardSubtitle="Another Year Together"
      boardDate="June 2009"
      mood="warm"
      ageStage="std1"
      populated
      reserveCenterBench
      showTeacher
    >
      <SteelTiffinBox position={[0.05, 0.78, -0.1]} opened />

      <StylizedCharacter
        id="boy"
        position={[-0.35, 0.08, 0.35]}
        rotation={[0, Math.PI - 0.12, 0]}
        age="std1"
        pose="laughing"
        expression="laughing"
        animOffset={0.3}
      />
      <StylizedCharacter
        id="song"
        position={[0.35, 0.08, 0.35]}
        rotation={[0, Math.PI + 0.14, 0]}
        age="std1"
        pose="laughing"
        expression="laughing"
        animOffset={0.9}
      />
      <StylizedCharacter
        id="introGirl"
        position={[0.98, 0.08, 0.35]}
        rotation={[0, Math.PI + 0.2, 0]}
        age="std1"
        pose="sitting"
        expression="smiling"
        animOffset={1.5}
      />
      <StylizedCharacter
        id="otherBoy"
        position={[-0.98, 0.08, 0.35]}
        rotation={[0, Math.PI - 0.2, 0]}
        age="std1"
        pose="sitting"
        expression="smiling"
        animOffset={2.1}
      />
    </SchoolClassroom>
  );
}
