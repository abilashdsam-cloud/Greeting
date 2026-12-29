"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 15 — The Class Monitor's Favourite Exception
 * Song stands at the front monitoring the class and writes down talking students' names,
 * but when the boy talks she simply gives him a playful warning without writing his name.
 */
export default function ClassMonitorScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const monitorOpen = useStoryStore((s) => s.interactions.monitorNotebookOpen);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);

  const warningBoy = elapsed >= 7.8 && elapsed < 13.8;

  useCinematicCamera({
    position: elapsed < 4.5
      ? [3.8, 2.3, -2.9]
      : warningBoy
      ? [0.65, 1.52, -0.25]
      : [-1.4, 1.68, -0.35],
    target: warningBoy ? [0, 1.05, 0.34] : [0, 1.15, -2.2],
    fov: warningBoy ? 36 : 46,
    duration: 1.8,
    reducedMotion,
  });

  const handleOpenNotebook = () => {
    audioEngine.playEffect("pageTurn");
    updateInteraction("monitorNotebookOpen", true);
  };

  return (
    <SchoolClassroom
      boardTitle="Class Monitor"
      boardSubtitle="Silence Please!"
      boardDate="Std III • Sec A"
      mood="warm"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher={false}
    >
      {/* Song standing in front as Class Monitor holding her notebook */}
      <StylizedCharacter
        id="song"
        position={[0.45, 0, -2.35]}
        rotation={[0, -0.18, 0]}
        age="std3"
        pose={warningBoy ? "teacherWarning" : "monitoring"}
        expression={warningBoy ? "playful" : "determined"}
        holdingNotebook
        notebookColor="#8f383d"
        highlighted={!monitorOpen && elapsed > 9}
        onClick={handleOpenNotebook}
        animOffset={0.4}
      />

      {/* Boy sitting in center beside Other Girl on his left (Song is up front monitoring!) */}
      <StylizedCharacter
        id="introGirl"
        position={[-0.78, 0.08, 0.34]}
        rotation={[0, Math.PI, 0]}
        age="std3"
        pose="sitting"
        expression="smiling"
        animOffset={1.5}
      />
      <StylizedCharacter
        id="boy"
        position={[0, 0.08, 0.34]}
        rotation={[0, Math.PI, 0]}
        age="std3"
        pose={warningBoy ? "smiling" : "talking"}
        expression={warningBoy ? "playful" : "smiling"}
        animOffset={0.7}
      />
    </SchoolClassroom>
  );
}
