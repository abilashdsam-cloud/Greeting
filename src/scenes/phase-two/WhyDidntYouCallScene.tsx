"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { ThirdStandardBenchTrio } from "@/components/characters/ThirdStandardBenchTrio";
import { ResidentialQuarters } from "@/components/environments/ResidentialQuarters";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 19 — Why Didn't You Call Me?
 * Back in Section A classroom: boy tells Song about seeing her house & sister's poster.
 * Includes a brief flashback of the house exterior, plus an optional clearly marked
 * soft dreamlike symbolic moment of playing together (NOT presented as an actual event).
 */
export default function WhyDidntYouCallScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const showDream = useStoryStore((s) => s.interactions.showDreamSequence);
  const inFlashback = elapsed >= 5.8 && elapsed < 8.4 && !showDream;
  const inDream = showDream || (elapsed >= 14.8 && elapsed < 18.8);

  useCinematicCamera({
    position: inFlashback
      ? [1.45, 1.9, 1.9]
      : inDream
      ? [0, 2.2, 5.8]
      : [0.25, 1.48, -2.0],
    target: inFlashback ? [1.45, 1.85, -1.9] : inDream ? [0, 1.0, 1.6] : [0.25, 1.0, 0.34],
    fov: inFlashback ? 32 : inDream ? 42 : 34,
    duration: 1.7,
    reducedMotion,
  });

  if (inFlashback) {
    return <ResidentialQuarters />;
  }

  if (inDream) {
    return (
      <ResidentialQuarters dreamMode>
        {/* Symbolic imagined moment only (soft warm dreamlike atmosphere) */}
        <StylizedCharacter
          id="boy"
          position={[-0.75, 0, 1.8]}
          rotation={[0, 0.85, 0]}
          age="std3"
          outfit="casualHome"
          pose="waving"
          expression="laughing"
          animOffset={0.3}
        />
        <StylizedCharacter
          id="song"
          position={[0.75, 0, 1.8]}
          rotation={[0, -0.85, 0]}
          age="std3"
          outfit="colouredDress"
          pose="waving"
          expression="laughing"
          animOffset={0.9}
        />
      </ResidentialQuarters>
    );
  }

  const songReacting = elapsed >= 8.4;

  return (
    <SchoolClassroom
      boardTitle="Section A • Std III"
      boardSubtitle="A Small Wish"
      boardDate="2011"
      mood="warm"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher
    >
      <ThirdStandardBenchTrio
        boyPose={songReacting ? "smiling" : "whisperRight"}
        boyExpression={songReacting ? "shy" : "smiling"}
        songPose={songReacting ? "talking" : "sitting"}
        songExpression={songReacting ? "pouting" : "surprised"}
        otherGirlPose="sitting"
        otherGirlExpression="smiling"
      />
    </SchoolClassroom>
  );
}
