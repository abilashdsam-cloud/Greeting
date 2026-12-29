"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SchoolClassroom } from "@/components/environments/SchoolClassroom";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { getCalendarPageTexture } from "@/lib/textures";
import type { SceneComponentProps } from "@/types/scene";

const MONTHS = ["June", "July", "August", "September", "October", "November", "December", "January", "February", "March"];

/**
 * Scene 08 — A Year Without You (Second Standard)
 * Symbolic cinematic time-lapse: turning calendar pages, empty classroom bench,
 * shifting daylight & monsoon rain outside the window.
 */
export default function YearWithoutYouScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const monthIdx = Math.min(MONTHS.length - 1, Math.floor(elapsed / 1.45));
  const year = monthIdx >= 7 ? "2011" : "2010";
  const calTex = useMemo(() => getCalendarPageTexture(MONTHS[monthIdx], year), [monthIdx, year]);
  const pageRef = useRef<THREE.Mesh>(null);
  const rainCuePlayed = useRef(false);

  const isMonsoon = monthIdx >= 2 && monthIdx <= 5;

  useEffect(() => {
    if (isMonsoon && !rainCuePlayed.current) {
      rainCuePlayed.current = true;
      audioEngine.playEffect("rain");
    }
  }, [isMonsoon]);

  useFrame(({ clock }) => {
    if (pageRef.current) {
      const localPhase = (elapsed % 1.45) / 1.45;
      if (localPhase > 0.78) {
        pageRef.current.rotation.x = -((localPhase - 0.78) / 0.22) * 1.1;
      } else {
        pageRef.current.rotation.x = THREE.MathUtils.lerp(
          pageRef.current.rotation.x,
          Math.sin(clock.getElapsedTime() * 1.4) * 0.02,
          0.12
        );
      }
    }
  });

  useCinematicCamera({
    position: [-1.4 + (elapsed / 20) * 2.2, 1.85, -3.1],
    target: [0, 1.3, 0.25],
    fov: 40,
    duration: 2.0,
    reducedMotion,
  });

  return (
    <SchoolClassroom
      boardTitle="Second Standard"
      boardSubtitle={`${MONTHS[monthIdx]} ${year}`}
      boardDate="Time Passing..."
      mood={isMonsoon ? "monsoon" : "melancholy"}
      rainOutside={isMonsoon}
      ageStage="std2"
      populated
      sparseCrowd
      reserveCenterBench
      showTeacher={false}
    >
      {/* Symbolic turning wall calendar suspended near the empty bench */}
      <group position={[0, 2.35, -1.6]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[1.18, 0.08, 0.08]} />
          <meshStandardMaterial color="#3c2618" />
        </mesh>
        <mesh ref={pageRef} position={[0, 0, 0.02]}>
          <planeGeometry args={[1.08, 1.32]} />
          <meshStandardMaterial map={calTex} roughness={0.82} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </SchoolClassroom>
  );
}
