"use client";

import { useEffect, useRef } from "react";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { ThirdStandardBenchTrio } from "@/components/characters/ThirdStandardBenchTrio";
import { ResidentialQuarters } from "@/components/environments/ResidentialQuarters";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { SchoolExteriorAndCorridor } from "@/components/environments/SchoolExteriorAndCorridor";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 20 — The End of Third Standard
 * Symbolic emotional montage of the year's memories:
 *  - Classroom full -> school bell rings -> students packing bags
 *  - Brief visual flashback echoes (trio bench, red ruler, residential quarters)
 *  - Classroom grows quiet & empty -> slow pullback from the 3-friend wooden bench
 *  - Corridor glide -> wide golden evening shot of school building & water fountain
 *  - Fade to black: "End of Third Standard" / "And then, another academic year began..." / "To be continued..."
 */
export default function ThirdStandardEndingScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const bellPlayed = useRef(false);
  useEffect(() => {
    if (elapsed > 3.2 && !bellPlayed.current) {
      bellPlayed.current = true;
      audioEngine.playEffect("schoolBell");
    }
  }, [elapsed]);

  const beat =
    elapsed < 6.5
      ? "packing"
      : elapsed < 9.5
      ? "flashbackQuarters"
      : elapsed < 15.8
      ? "emptyBench"
      : elapsed < 18.8
      ? "corridor"
      : "exterior";

  let camPos: [number, number, number] = [3.6, 2.35, -3.0];
  let camTarget: [number, number, number] = [0, 1.0, 1.2];
  let fov = 46;

  if (beat === "packing") {
    camPos = [3.6 - elapsed * 0.25, 2.15, -2.9];
    camTarget = [0, 1.0, 0.8];
    fov = 46;
  } else if (beat === "flashbackQuarters") {
    camPos = [1.2, 2.0, 4.8];
    camTarget = [0.6, 1.6, -2.0];
    fov = 38;
  } else if (beat === "emptyBench") {
    const p = (elapsed - 9.5) / 6.3;
    camPos = [0.15, 1.48 + p * 0.7, -1.9 - p * 1.4];
    camTarget = [0, 0.9, 0.3];
    fov = 36 + p * 8;
  } else if (beat === "corridor") {
    camPos = [-2.5 + (elapsed - 15.8) * 1.6, 1.7, 3.3];
    camTarget = [0, 1.3, -1.6];
    fov = 42;
  } else {
    // Wide golden evening shot of the modern school building & water fountain
    camPos = [1.8, 2.8, 10.6];
    camTarget = [0.6, 1.5, -1.2];
    fov = 46;
  }

  useCinematicCamera({ position: camPos, target: camTarget, fov, duration: 2.0, reducedMotion });

  if (beat === "flashbackQuarters") {
    return <ResidentialQuarters dreamMode />;
  }

  if (beat === "corridor" || beat === "exterior") {
    return <SchoolExteriorAndCorridor mode={beat} mood="warm" populated={beat === "exterior"} />;
  }

  return (
    <SchoolClassroom
      boardTitle="End of Std III"
      boardSubtitle="Thank You for the Memories"
      boardDate="March 2012"
      mood="golden"
      ageStage="std3"
      populated={beat === "packing"}
      sparseCrowd={false}
      reserveCenterBench
      showTeacher={beat === "packing"}
    >
      {beat === "packing" && (
        <>
          <ThirdStandardBenchTrio
            boyPose="packingBag"
            boyExpression="smiling"
            songPose="packingBag"
            songExpression="smiling"
            otherGirlPose="packingBag"
            otherGirlExpression="smiling"
            hasBags
          />
          <StylizedCharacter
            id="teacher"
            position={[-2.9, 0, -2.5]}
            rotation={[0, 0.35, 0]}
            age="adult"
            outfit="teacherSaree"
            pose="smiling"
            expression="smiling"
            holdingRedRuler
          />
        </>
      )}
    </SchoolClassroom>
  );
}
