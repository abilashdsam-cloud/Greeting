"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolExteriorAndCorridor } from "@/components/environments/SchoolExteriorAndCorridor";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 10 — Section A or Section B? (Third Standard, Day Two)
 * Corridor with two doors: Section A (Song) and Section B (best friend from before school).
 * Both choices respectfully lead to the real incident of requesting a section change.
 */
export default function SectionSelectionScene({ reducedMotion }: SceneComponentProps) {
  const choice = useStoryStore((s) => s.interactions.sectionChoice);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const nextScene = useStoryStore((s) => s.nextScene);

  useCinematicCamera({
    position: choice === "A" ? [-2.2, 1.75, 3.3] : choice === "B" ? [2.2, 1.75, 3.3] : [0, 1.85, 5.2],
    target: choice === "A" ? [-2.5, 1.4, -2.0] : choice === "B" ? [2.5, 1.4, -2.0] : [0, 1.45, -2.0],
    fov: 42,
    duration: 1.5,
    reducedMotion,
  });

  const handleSelectDoor = (section: "A" | "B") => {
    updateInteraction("sectionChoice", section);
    audioEngine.playEffect("chime");
    window.setTimeout(() => nextScene(), 2200);
  };

  return (
    <SchoolExteriorAndCorridor
      mode="corridor"
      mood="warm"
      showSectionDoors
      highlightDoor={choice === "none" ? "both" : choice}
      onSelectDoor={handleSelectDoor}
    >
      {/* Boy standing between the two classroom doors */}
      <StylizedCharacter
        id="boy"
        position={[choice === "A" ? -1.4 : choice === "B" ? 1.4 : 0, 0, 0.7]}
        rotation={[0, choice === "A" ? -Math.PI * 0.7 : choice === "B" ? Math.PI * 0.7 : Math.PI, 0]}
        age="std3"
        pose="lookingAround"
        expression="neutral"
        hasBag
      />

      {/* Song briefly visible outside Section A */}
      <StylizedCharacter
        id="song"
        position={[-2.6, 0, -1.05]}
        rotation={[0, 0.25, 0]}
        age="std3"
        pose="waving"
        expression="smiling"
        animOffset={0.6}
      />

      {/* Childhood best friend outside Section B */}
      <StylizedCharacter
        id="bestFriend"
        position={[2.6, 0, -1.05]}
        rotation={[0, -0.25, 0]}
        age="std3"
        pose="waving"
        expression="smiling"
        animOffset={1.2}
      />
    </SchoolExteriorAndCorridor>
  );
}
