"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolExteriorAndCorridor } from "@/components/environments/SchoolExteriorAndCorridor";
import { SchoolOffice } from "@/components/environments/SchoolOffice";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 11 — A Father's Help (Third Standard)
 * Father visits the school office, requests the section transfer from B to A,
 * school approves, and the boy happily walks down the sunlit corridor toward Section A.
 */
export default function FatherHelpScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const walkingToClass = elapsed > 9.0;

  useCinematicCamera({
    position: walkingToClass ? [-2.4, 1.7, 3.8] : [0, 1.7, 3.3],
    target: walkingToClass ? [-2.2, 1.15, -1.5] : [0, 1.1, -1.4],
    fov: 40,
    duration: 1.8,
    reducedMotion,
  });

  if (!walkingToClass) {
    return (
      <SchoolOffice>
        <StylizedCharacter
          id="teacher"
          position={[0, 0, -2.5]}
          rotation={[0, 0, 0]}
          age="adult"
          outfit="teacherSaree"
          pose="talking"
          expression="smiling"
          animOffset={0.5}
        />
        <StylizedCharacter
          id="father"
          position={[-0.65, 0, -0.35]}
          rotation={[0, Math.PI - 0.25, 0]}
          age="adult"
          outfit="parentShirt"
          pose="talking"
          expression="smiling"
          animOffset={1.0}
        />
        <StylizedCharacter
          id="boy"
          position={[0.55, 0, -0.2]}
          rotation={[0, Math.PI + 0.3, 0]}
          age="std3"
          pose="smiling"
          expression="smiling"
          hasBag
        />
      </SchoolOffice>
    );
  }

  const x = 1.6 - Math.min(3.8, (elapsed - 9.0) * 0.65);

  return (
    <SchoolExteriorAndCorridor
      mode="corridor"
      mood="warm"
      showSectionDoors
      highlightDoor="A"
    >
      <StylizedCharacter
        id="boy"
        position={[x, 0, 0.2]}
        rotation={[0, -Math.PI * 0.55, 0]}
        age="std3"
        pose="walking"
        expression="laughing"
        hasBag
      />
    </SchoolExteriorAndCorridor>
  );
}
