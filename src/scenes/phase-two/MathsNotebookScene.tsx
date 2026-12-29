"use client";

import { ThirdStandardBenchTrio } from "@/components/characters/ThirdStandardBenchTrio";
import { ClassroomNotebookProp } from "@/components/environments/PhaseTwoProps";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 17 — The Maths Notebook (Third Standard)
 * Boy borrows Song's Maths notebook after being absent.
 * Note: Exact sequence of borrowing & returning notebooks remains configurable.
 */
export default function MathsNotebookScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const mathsOpen = useStoryStore((s) => s.interactions.mathsNotebookOpen);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);

  const passing = elapsed >= 6.5 && elapsed < 13.5;

  useCinematicCamera({
    position: elapsed < 6 ? [-0.25, 1.45, -1.95] : [0.42, 1.38, -1.4],
    target: [0.35, 0.94, 0.25],
    fov: 34,
    duration: 1.8,
    reducedMotion,
  });

  const handleOpen = () => {
    audioEngine.playEffect("pageTurn");
    updateInteraction("mathsNotebookOpen", true);
  };

  return (
    <SchoolClassroom
      boardTitle="Mathematics"
      boardSubtitle="Std III • Sec A"
      boardDate="2011"
      mood="warm"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher
    >
      <ClassroomNotebookProp
        position={[passing ? 0.35 : 0.72, 0.81, -0.1]}
        label="Maths"
        color="#355c7d"
        highlighted={!mathsOpen && elapsed > 4}
        onClick={handleOpen}
      />
      <ClassroomNotebookProp
        position={[0.0, 0.81, -0.12]}
        label="Notes"
        color="#6a5e4f"
      />

      <ThirdStandardBenchTrio
        boyPose={passing ? "passingNotebook" : "writing"}
        boyExpression="smiling"
        boyHoldingNotebook={false}
        songPose={passing ? "passingNotebook" : "sitting"}
        songExpression="smiling"
        songHoldingNotebook={passing}
        songNotebookColor="#355c7d"
        otherGirlPose="writing"
        otherGirlExpression="neutral"
        onSongClick={handleOpen}
      />
    </SchoolClassroom>
  );
}
