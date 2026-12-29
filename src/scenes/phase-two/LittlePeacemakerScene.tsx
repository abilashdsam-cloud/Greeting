"use client";

import { ThirdStandardBenchTrio } from "@/components/characters/ThirdStandardBenchTrio";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 16 — The Little Peacemaker
 * Song (+X, boy's right) and the other girl (-X, boy's left) stop speaking directly
 * and pass messages back & forth through the boy sitting in the center until they reconcile.
 */
export default function LittlePeacemakerScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const step = useStoryStore((s) => s.interactions.peacemakerStep);
  const autoStep = step > 0 ? step : elapsed > 16 ? 3 : elapsed > 10 ? 2 : elapsed > 4 ? 1 : 0;
  const reconciled = autoStep === 3;

  useCinematicCamera({
    position: [Math.sin(elapsed * 0.4) * 0.45, 1.48, -2.05],
    target: [0, 1.0, 0.34],
    fov: 35,
    duration: 1.5,
    reducedMotion,
  });

  const boyPose = reconciled
    ? "laughing"
    : autoStep === 1
    ? "whisperRight"
    : autoStep === 2
    ? "whisperLeft"
    : "lookingAround";

  return (
    <SchoolClassroom
      boardTitle="Section A • Std III"
      boardSubtitle="The Messenger"
      boardDate="2011"
      mood="bright"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher
    >
      <ThirdStandardBenchTrio
        boyPose={boyPose}
        boyExpression={reconciled ? "laughing" : autoStep === 0 ? "confused" : "playful"}
        songPose={reconciled ? "laughing" : autoStep === 1 ? "whisperLeft" : "lookAwayRight"}
        songExpression={reconciled ? "laughing" : "pouting"}
        otherGirlPose={reconciled ? "laughing" : autoStep === 2 ? "whisperRight" : "lookAwayLeft"}
        otherGirlExpression={reconciled ? "laughing" : "pouting"}
      />
    </SchoolClassroom>
  );
}
