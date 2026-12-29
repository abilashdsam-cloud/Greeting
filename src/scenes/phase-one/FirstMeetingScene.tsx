"use client";

import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { SchoolExteriorAndCorridor } from "@/components/environments/SchoolExteriorAndCorridor";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 01 — The Beginning (June 2008, UKG)
 * Begins outside the populated modern school campus with its water fountain,
 * moves through the active corridor, and enters the fully populated ~30-student
 * classroom with a 6-beat cinematic camera sequence:
 *  1. Wide-angle shot of the entire populated classroom
 *  2. Students interacting naturally
 *  3. Slowly gliding between the wooden benches
 *  4. Focus on the girl introducing Song to the boy
 *  5. Reveal the four friends sitting together
 *  6. Gentle depth-of-field compression highlighting the four main characters
 */
export default function FirstMeetingScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const benchTapped = useStoryStore((s) => s.interactions.benchTapped);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const nextScene = useStoryStore((s) => s.nextScene);

  const phase = elapsed < 3.6 ? "exterior" : elapsed < 6.0 ? "corridor" : "classroom";

  let camPos: [number, number, number] = [0.8, 2.5, 9.6];
  let camTarget: [number, number, number] = [0.6, 1.5, -1.6];
  let fov = 42;

  if (phase === "exterior") {
    camPos = [1.4, 2.6, 10.6 - elapsed * 0.65];
    camTarget = [0.9, 1.4, 0.2];
    fov = 44;
  } else if (phase === "corridor") {
    camPos = [-3.2 + (elapsed - 3.6) * 1.6, 1.65, 3.2];
    camTarget = [0, 1.25, -1.6];
    fov = 40;
  } else if (elapsed < 8.4) {
    // 1. Wide-angle shot from the front of the room showing all ~30 students & teacher
    camPos = [4.6, 2.55, -3.1];
    camTarget = [-0.2, 0.95, 2.1];
    fov = 52;
  } else if (elapsed < 10.6) {
    // 2–3. Smooth glide past the benches showing students writing, reading & chatting
    const p = (elapsed - 8.4) / 2.2;
    camPos = [3.6 - p * 3.1, 2.0 - p * 0.42, -2.85 + p * 0.85];
    camTarget = [0.05, 1.0, 0.9 - p * 0.55];
    fov = 44;
  } else if (elapsed < 13.4) {
    // 4. Focus on the girl introducing Song to the boy (all seated classmates behind them)
    camPos = [1.35, 1.46, -1.95];
    camTarget = [0.22, 1.0, 0.34];
    fov = 34;
  } else {
    // 5–6. Reveal the four friends sitting together with the populated classroom softly behind
    camPos = [0.05, 1.46, -2.05];
    camTarget = [0, 0.98, 0.45];
    fov = 34;
  }

  useCinematicCamera({
    position: camPos,
    target: camTarget,
    fov,
    duration: phase === "classroom" ? 1.9 : 1.5,
    reducedMotion,
  });

  const handleBenchClick = () => {
    updateInteraction("benchTapped", true);
    audioEngine.playEffect("chime");
    window.setTimeout(() => nextScene(), 900);
  };

  if (phase === "exterior" || phase === "corridor") {
    return (
      <SchoolExteriorAndCorridor mode={phase} mood="warm" populated>
        <StylizedCharacter
          id="boy"
          position={phase === "exterior" ? [-0.6, 0, 3.2] : [-0.4, 0, 0.6]}
          rotation={[0, phase === "exterior" ? Math.PI : Math.PI / 2, 0]}
          age="ukg"
          pose="walking"
          expression="smiling"
          hasBag
        />
      </SchoolExteriorAndCorridor>
    );
  }

  const introTalking = elapsed >= 8.8 && elapsed < 11.4;
  const songHi = elapsed >= 11.6 && elapsed < 13.5;
  const boyHi = elapsed >= 13.6;

  return (
    <SchoolClassroom
      boardTitle="Welcome to UKG"
      boardSubtitle="A New Beginning"
      boardDate="June 2008"
      mood="warm"
      ageStage="ukg"
      populated
      reserveCenterBench
      showTeacher
      highlightFrontBench={!benchTapped && elapsed > 10}
      onFrontBenchClick={handleBenchClick}
    >
      {/* Four main characters sitting together on the same wooden bench among ~30 classmates */}
      <StylizedCharacter
        id="otherBoy"
        position={[-0.95, 0.08, 0.34]}
        rotation={[0, Math.PI, 0]}
        age="ukg"
        pose="sitting"
        expression="smiling"
        animOffset={0.5}
      />
      <StylizedCharacter
        id="boy"
        position={[-0.32, 0.08, 0.34]}
        rotation={[0, Math.PI - 0.14, 0]}
        age="ukg"
        pose={boyHi ? "waving" : "sitting"}
        expression={boyHi ? "smiling" : "shy"}
        animOffset={1.1}
        onClick={handleBenchClick}
      />
      <StylizedCharacter
        id="song"
        position={[0.32, 0.08, 0.34]}
        rotation={[0, Math.PI + 0.16, 0]}
        age="ukg"
        pose={songHi ? "waving" : "sitting"}
        expression={songHi ? "laughing" : "smiling"}
        animOffset={1.7}
        onClick={handleBenchClick}
      />
      <StylizedCharacter
        id="introGirl"
        position={[0.95, 0.08, 0.34]}
        rotation={[0, Math.PI + 0.25, 0]}
        age="ukg"
        pose={introTalking ? "talking" : "sitting"}
        expression={introTalking ? "talking" : "smiling"}
        animOffset={2.2}
      />
    </SchoolClassroom>
  );
}
