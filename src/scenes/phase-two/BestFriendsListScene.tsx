"use client";

import { useEffect, useRef } from "react";
import { ThirdStandardBenchTrio } from "@/components/characters/ThirdStandardBenchTrio";
import { ClassroomNotebookProp } from "@/components/environments/PhaseTwoProps";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 14 — First on Your List (Third Standard)
 * Song writes a Best Friends list on the last page of her notebook,
 * with the boy's configurable name right at #1.
 */
export default function BestFriendsListScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const notebookOpen = useStoryStore((s) => s.interactions.bestFriendNotebookOpen);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const pencilPlayed = useRef(false);

  useEffect(() => {
    if (elapsed > 2.2 && !pencilPlayed.current) {
      pencilPlayed.current = true;
      audioEngine.playEffect("pencilWriting");
    }
  }, [elapsed]);

  const warmReturn = elapsed >= 15 && !notebookOpen;

  useCinematicCamera({
    position: warmReturn
      ? [0.2, 1.48, -2.05]
      : elapsed < 4.5
      ? [1.8, 1.6, -2.1]
      : [0.95, 1.28, -1.05],
    target: warmReturn ? [0.25, 1.0, 0.34] : [0.78, 0.85, 0.0],
    fov: warmReturn ? 34 : 31,
    duration: 1.9,
    reducedMotion,
  });

  const handleOpen = () => {
    audioEngine.playEffect("pageTurn");
    updateInteraction("bestFriendNotebookOpen", true);
  };

  return (
    <SchoolClassroom
      boardTitle="Section A • Std III"
      boardSubtitle="A Little Secret"
      boardDate="2011"
      mood="golden"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher
    >
      {/* Interactive Song's notebook sitting on her desk */}
      <ClassroomNotebookProp
        position={[0.78, 0.81, -0.1]}
        label="Song's Book"
        color="#8b3c4b"
        highlighted={!notebookOpen && elapsed > 3.5}
        onClick={handleOpen}
      />

      <ThirdStandardBenchTrio
        boyPose="sitting"
        boyExpression={warmReturn ? "smiling" : "neutral"}
        songPose={warmReturn ? "smiling" : "writing"}
        songExpression="smiling"
        otherGirlPose="sitting"
        otherGirlExpression="smiling"
        onSongClick={handleOpen}
      />
    </SchoolClassroom>
  );
}
