"use client";

import { useRef } from "react";
import { Butterflies } from "@/components/cinematic/AtmosphericEffects";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 09 — The Butterflies Returned (Third Standard, Day One)
 * Combined classroom filled with students before sections are separated.
 * Interactive element: Look around the classroom and click Song to trigger the reunion!
 */
export default function ReunionScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const songFound = useStoryStore((s) => s.interactions.songFound);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const playedHeartbeat = useRef(false);

  const found = songFound || elapsed > 12;

  const camPos: [number, number, number] = found
    ? [1.85, 1.48, -1.85]
    : [Math.sin(elapsed * 0.45) * 1.9, 1.85, -3.1];

  const camTarget: [number, number, number] = found
    ? [3.05, 1.0, 0.34]
    : [Math.sin(elapsed * 0.35) * 2.2, 1.05, 0.6];

  useCinematicCamera({
    position: camPos,
    target: camTarget,
    fov: found ? 34 : 42,
    duration: found ? 2.4 : 1.4,
    reducedMotion,
  });

  const handleFindSong = () => {
    updateInteraction("songFound", true);
    if (!playedHeartbeat.current) {
      playedHeartbeat.current = true;
      audioEngine.playEffect("heartbeat");
      window.setTimeout(() => audioEngine.playEffect("chime"), 520);
    }
  };

  return (
    <SchoolClassroom
      boardTitle="Third Standard"
      boardSubtitle="Combined Class • Day 1"
      boardDate="June 2011"
      mood={found ? "golden" : "warm"}
      ageStage="std3"
      populated
      reserveCenterBench
      reserveRightFrontBench
      showTeacher
    >
      {/* Boy entering and spotting Song */}
      <StylizedCharacter
        id="boy"
        position={[-2.1, 0, 1.4]}
        rotation={[0, found ? Math.PI * 0.38 : Math.PI * 0.6, 0]}
        age="std3"
        pose={found ? "surprised" : "lookingAround"}
        expression={found ? "surprised" : "neutral"}
        hasBag
      />

      {/* Song seated on the right-front bench among classmates */}
      <StylizedCharacter
        id="song"
        position={[3.1, 0.08, 0.34]}
        rotation={[0, Math.PI + (found ? 0.35 : 0), 0]}
        age="std3"
        pose={found ? "waving" : "sitting"}
        expression={found ? "smiling" : "neutral"}
        highlighted={!found && elapsed > 3.5}
        onClick={handleFindSong}
        animOffset={1.1}
      />

      {/* Symbolic glowing butterflies around Song once spotted */}
      <Butterflies center={[3.1, 1.35, 0.34]} active={found} />
    </SchoolClassroom>
  );
}
