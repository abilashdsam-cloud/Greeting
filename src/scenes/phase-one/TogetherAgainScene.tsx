"use client";

import { DustParticles } from "@/components/cinematic/AtmosphericEffects";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 12 — Right Beside You (Third Standard, Section A)
 * Song wears her configurable coloured dress (`outfit="colouredDress"`).
 * The boy walks to her bench as the teacher gestures, sits right beside her,
 * and the scene holds in a warm golden freeze-frame before fading out with:
 * "This was only the beginning..." / "Some stories are too beautiful to end here."
 */
export default function TogetherAgainScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const seated = elapsed >= 12.2;
  const freeze = elapsed >= 19.5;
  const walkProgress = Math.min(1, Math.max(0, (elapsed - 4.0) / 8.0));

  const boyX = seated ? -0.34 : 3.2 - walkProgress * 3.54;
  const boyZ = seated ? 0.34 : -1.2 + walkProgress * 1.54;

  useCinematicCamera({
    position: freeze
      ? [0.05, 1.46, -1.95]
      : seated
      ? [0.55, 1.5, -2.25]
      : [1.6 - walkProgress * 1.0, 1.72, -2.65 + walkProgress * 0.35],
    target: seated ? [0, 1.0, 0.34] : [boyX * 0.4 + 0.2, 1.02, 0.3],
    fov: freeze ? 34 : 40,
    duration: 2.2,
    reducedMotion,
    subtleDrift: freeze ? 0.01 : 0.06,
  });

  return (
    <SchoolClassroom
      boardTitle="Section A"
      boardSubtitle="Third Standard"
      boardDate="June 2011"
      mood="golden"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher={false}
    >
      {/* Teacher gesturing gently toward Song's bench */}
      <StylizedCharacter
        id="teacher"
        position={[2.0, 0, -1.9]}
        rotation={[0, -0.5, 0]}
        age="adult"
        outfit="teacherSaree"
        pose={seated ? "smiling" : "talking"}
        expression="smiling"
        animOffset={0.4}
      />

      {/* Song in her configurable coloured dress (NOT regular school uniform) */}
      <StylizedCharacter
        id="song"
        position={[0.34, 0.08, 0.34]}
        rotation={[0, Math.PI + (seated ? 0.14 : 0), 0]}
        age="std3"
        outfit="colouredDress"
        pose="sitting"
        expression="smiling"
        animOffset={0.9}
      />

      {/* Boy walks up and finally sits right beside Song */}
      <StylizedCharacter
        id="boy"
        position={[boyX, seated ? 0.08 : 0, boyZ]}
        rotation={[0, seated ? Math.PI - 0.14 : -Math.PI * 0.65, 0]}
        age="std3"
        pose={seated ? "sitting" : elapsed < 4 ? "idle" : "walking"}
        expression={seated ? "laughing" : "smiling"}
        hasBag={!seated}
        animOffset={1.3}
      />

      <DustParticles count={110} spread={[7, 3.6, 5]} origin={[0, 1.8, 0.2]} color="#ffe5a0" size={0.08} speed={freeze ? 0.06 : 0.2} />
    </SchoolClassroom>
  );
}
