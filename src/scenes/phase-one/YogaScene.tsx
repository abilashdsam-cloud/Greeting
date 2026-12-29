"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { YogaGround } from "@/components/environments/YogaGround";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 05 — Saturday Yoga Class (First Standard)
 * Boy and Song are assigned to different yoga batches.
 * Choosing his original batch gently nudges toward Song's batch so the real story holds.
 */
export default function YogaScene({ reducedMotion }: SceneComponentProps) {
  const yogaBatchChoice = useStoryStore((s) => s.interactions.yogaBatchChoice);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const boyGroupRef = useRef<THREE.Group>(null);

  const joinedSong = yogaBatchChoice === "song";

  useCinematicCamera({
    position: joinedSong ? [2.1, 2.0, 5.4] : [0, 2.4, 7.2],
    target: joinedSong ? [2.8, 0.95, 0.2] : [0, 0.95, 0.1],
    fov: 40,
    duration: 1.8,
    reducedMotion,
  });

  useFrame(() => {
    if (boyGroupRef.current) {
      const targetX = joinedSong ? 1.88 : -2.9;
      boyGroupRef.current.position.x = THREE.MathUtils.lerp(
        boyGroupRef.current.position.x,
        targetX,
        0.045
      );
    }
  });

  const selectBatch = (batch: "original" | "song") => {
    updateInteraction("yogaBatchChoice", batch);
    audioEngine.playEffect(batch === "song" ? "laughter" : "footsteps");
  };

  return (
    <YogaGround
      highlightedBatch={joinedSong ? "song" : yogaBatchChoice === "original" ? "original" : "song"}
      onSelectBatch={selectBatch}
    >
      {/* Left batch (Boy's original assigned batch) */}
      <StylizedCharacter
        id="studentB"
        position={[-3.9, 0, 0.2]}
        age="std1"
        outfit="yogaUniform"
        pose="yogaTree"
        expression="neutral"
        animOffset={0.4}
      />
      <StylizedCharacter
        id="studentD"
        position={[-1.9, 0, 0.2]}
        age="std1"
        outfit="yogaUniform"
        pose="yogaArmsUp"
        expression="neutral"
        animOffset={1.1}
      />

      {/* The boy sneaks over from Batch 1 (-2.9) to Song's batch (1.88) */}
      <group ref={boyGroupRef} position={[-2.9, 0, 0.2]}>
        <StylizedCharacter
          id="boy"
          age="std1"
          outfit="yogaUniform"
          pose={joinedSong ? "yogaTree" : "lookingAround"}
          expression={joinedSong ? "laughing" : yogaBatchChoice === "original" ? "shy" : "smiling"}
          highlighted={!joinedSong}
          animOffset={0.2}
          onClick={() => selectBatch("song")}
        />
      </group>

      {/* Right batch (Song's batch) */}
      <StylizedCharacter
        id="song"
        position={[2.9, 0, 0.2]}
        age="std1"
        outfit="yogaUniform"
        pose="yogaTree"
        expression={joinedSong ? "laughing" : "smiling"}
        highlighted={!joinedSong}
        animOffset={0.8}
        onClick={() => selectBatch("song")}
      />
      <StylizedCharacter
        id="studentA"
        position={[3.9, 0, 0.2]}
        age="std1"
        outfit="yogaUniform"
        pose="yogaArmsUp"
        expression="smiling"
        animOffset={1.5}
      />
    </YogaGround>
  );
}
