"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { SteelTiffinBox } from "@/components/environments/SchoolProps";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 02 — The Little Gang of Four (UKG)
 * Cheerful classroom days: playing, laughing, opening the steel snack box, sharing snacks.
 */
export default function LittleGangScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const snackBoxOpened = useStoryStore((s) => s.interactions.snackBoxOpened);
  const snacksShared = useStoryStore((s) => s.interactions.snacksShared);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);

  const isOpened = snackBoxOpened || elapsed > 9.5;
  const isShared = snacksShared || elapsed > 12.2;

  useCinematicCamera({
    position: isShared ? [0.25, 1.48, -1.95] : [-1.1, 1.65, -2.35],
    target: [0, 0.95, 0.32],
    fov: 38,
    duration: 2.0,
    reducedMotion,
  });

  const handleOpenBox = () => {
    updateInteraction("snackBoxOpened", true);
    audioEngine.playEffect("chime");
    window.setTimeout(() => {
      updateInteraction("snacksShared", true);
      audioEngine.playEffect("laughter");
    }, 650);
  };

  return (
    <SchoolClassroom
      boardTitle="Snack Time"
      boardSubtitle="UKG • Best Days"
      boardDate="2008"
      mood="bright"
      ageStage="ukg"
      populated
      reserveCenterBench
      showTeacher
    >
      {/* Interactive classic steel tiffin box right on the desk */}
      <SteelTiffinBox
        position={[0, 0.78, -0.1]}
        opened={isOpened}
        highlighted={!isOpened}
        onClick={handleOpenBox}
      />
      <SteelTiffinBox position={[-0.68, 0.78, -0.12]} opened={isShared} />

      <StylizedCharacter
        id="otherBoy"
        position={[-0.95, 0.08, 0.34]}
        rotation={[0, Math.PI - 0.15, 0]}
        age="ukg"
        pose={isShared ? "laughing" : "sitting"}
        expression={isShared ? "laughing" : "smiling"}
        holdingSnack={isShared}
        animOffset={0.4}
      />
      <StylizedCharacter
        id="boy"
        position={[-0.32, 0.08, 0.34]}
        rotation={[0, Math.PI - 0.2, 0]}
        age="ukg"
        pose={isShared ? "sharingSnacks" : "sitting"}
        expression={isShared ? "laughing" : "smiling"}
        holdingSnack={isShared}
        animOffset={0.9}
      />
      <StylizedCharacter
        id="song"
        position={[0.32, 0.08, 0.34]}
        rotation={[0, Math.PI + 0.22, 0]}
        age="ukg"
        pose={isShared ? "sharingSnacks" : "sitting"}
        expression={isShared ? "laughing" : "smiling"}
        holdingSnack={isShared}
        animOffset={1.5}
      />
      <StylizedCharacter
        id="introGirl"
        position={[0.95, 0.08, 0.34]}
        rotation={[0, Math.PI + 0.18, 0]}
        age="ukg"
        pose={isShared ? "laughing" : "sitting"}
        expression="smiling"
        holdingSnack={isShared}
        animOffset={2.1}
      />
    </SchoolClassroom>
  );
}
