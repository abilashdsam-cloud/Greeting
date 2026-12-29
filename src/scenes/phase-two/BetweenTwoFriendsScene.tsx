"use client";

import { useEffect, useRef } from "react";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { ThirdStandardBenchTrio } from "@/components/characters/ThirdStandardBenchTrio";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 13 — Between Two Friends (Third Standard, Section A)
 * Seating arrangement (anatomical, facing chalkboard `-Z`):
 *   - Song sits on the boy's RIGHT (`+X`)
 *   - Boy sits in the CENTER (`0`)
 *   - Other Girl sits on the boy's LEFT (`-X`)
 *
 * Teacher notices their whispers, approaches with a red ruler, gives a light
 * playful warning, then walks away as the trio resume smiling & talking.
 */
export default function BetweenTwoFriendsScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const tapPlayed = useRef(false);
  const teacherApproaching = elapsed >= 12.2 && elapsed < 19.6;
  const teacherWarning = elapsed >= 14.5 && elapsed < 18.2;
  const afterWarning = elapsed >= 19.6;

  useEffect(() => {
    if (teacherWarning && !tapPlayed.current) {
      tapPlayed.current = true;
      audioEngine.playEffect("rulerTap");
    }
  }, [teacherWarning]);

  let camPos: [number, number, number] = [4.4, 2.55, -3.1];
  let camTarget: [number, number, number] = [0, 1.0, 1.4];
  let fov = 50;

  if (elapsed < 3.4) {
    // 1. Wide populated classroom shot
    camPos = [4.4, 2.55, -3.1];
    camTarget = [0, 1.0, 1.6];
    fov = 50;
  } else if (elapsed < 6.8) {
    // 2. Teacher conducting the lesson
    camPos = [-0.6, 1.72, -0.35];
    camTarget = [-2.9, 1.25, -2.5];
    fov = 38;
  } else if (elapsed < 12.2) {
    // 3-6. Close-up on the three friends talking & laughing together
    camPos = [0, 1.46, -2.05];
    camTarget = [0, 1.0, 0.34];
    fov = 35;
  } else if (elapsed < 19.6) {
    // 7-9. Teacher approaching with the red ruler & playful warning
    camPos = [2.1, 1.7, -2.35];
    camTarget = [0, 1.08, -0.15];
    fov = 40;
  } else {
    // 10. Amused trio resuming conversation after teacher leaves
    camPos = [0.2, 1.46, -2.0];
    camTarget = [0, 1.0, 0.34];
    fov = 34;
  }

  useCinematicCamera({ position: camPos, target: camTarget, fov, duration: 1.7, reducedMotion });

  const talkRight = elapsed >= 6.8 && elapsed < 9.2;
  const talkLeft = elapsed >= 9.2 && elapsed < 10.8;
  const trioLaugh = (elapsed >= 10.8 && elapsed < 12.2) || afterWarning;

  const teacherZ = teacherApproaching
    ? elapsed < 14.5
      ? -2.5 + ((elapsed - 12.2) / 2.3) * 1.45
      : elapsed > 18.2
      ? -1.05 - ((elapsed - 18.2) / 1.4) * 1.45
      : -1.05
    : -2.5;
  const teacherX = teacherApproaching ? -0.45 : -3.1;

  return (
    <SchoolClassroom
      boardTitle="Section A • Std III"
      boardSubtitle="English Lesson"
      boardDate="2011"
      mood="warm"
      ageStage="std3"
      populated
      reserveCenterBench
      showTeacher={false}
    >
      <StylizedCharacter
        id="teacher"
        position={[teacherX, 0, teacherZ]}
        rotation={[0, teacherApproaching ? 0.15 : 0.4, 0]}
        age="adult"
        outfit="teacherSaree"
        pose={teacherWarning ? "teacherWarning" : teacherApproaching ? "walking" : "talking"}
        expression={teacherWarning ? "playful" : "smiling"}
        holdingRedRuler
        animOffset={0.3}
      />

      <ThirdStandardBenchTrio
        boyPose={
          teacherWarning
            ? "sitting"
            : talkRight
            ? "whisperRight"
            : talkLeft
            ? "whisperLeft"
            : trioLaugh
            ? "laughing"
            : "sitting"
        }
        boyExpression={teacherWarning ? "shy" : trioLaugh ? "laughing" : "smiling"}
        songPose={teacherWarning ? "sitting" : talkRight ? "whisperLeft" : trioLaugh ? "laughing" : "sitting"}
        songExpression={teacherWarning ? "shy" : trioLaugh ? "laughing" : "smiling"}
        otherGirlPose={teacherWarning ? "sitting" : talkLeft ? "whisperRight" : trioLaugh ? "laughing" : "sitting"}
        otherGirlExpression={teacherWarning ? "shy" : trioLaugh ? "laughing" : "smiling"}
      />
    </SchoolClassroom>
  );
}
