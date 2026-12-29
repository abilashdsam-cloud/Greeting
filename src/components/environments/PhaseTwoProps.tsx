"use client";

import { useMemo } from "react";
import { getBirthdayPosterTexture, getNotebookCoverTexture } from "@/lib/textures";
import { PHASE_TWO_CONFIG } from "@/data/phaseTwoConfig";

export function RedRulerProp({
  position = [0, 0.81, -0.1],
  rotation = [0, 0.35, 0],
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[0.045, 0.015, 0.62]} />
        <meshStandardMaterial color="#c92e32" roughness={0.45} />
      </mesh>
    </group>
  );
}

export function ClassroomNotebookProp({
  position = [0, 0.8, -0.12],
  rotation = [0.08, 0.08, 0],
  label = "Maths",
  color = "#3d6b8e",
  highlighted = false,
  onClick,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  label?: string;
  color?: string;
  highlighted?: boolean;
  onClick?: () => void;
}) {
  const coverTex = useMemo(() => getNotebookCoverTexture(label, color), [label, color]);
  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[0.3, 0.032, 0.38]} />
        <meshStandardMaterial
          map={coverTex}
          emissive={highlighted ? "#f5c47b" : "#000000"}
          emissiveIntensity={highlighted ? 0.25 : 0}
          roughness={0.72}
        />
      </mesh>
    </group>
  );
}

export function BirthdayPosterProp({
  position = [1.45, 1.85, -1.78],
  sisterName = PHASE_TWO_CONFIG.birthdayPoster.sisterName,
  birthdayDate = PHASE_TWO_CONFIG.birthdayPoster.birthdayDate,
  onClick,
}: {
  position?: [number, number, number];
  sisterName?: string;
  birthdayDate?: string;
  onClick?: () => void;
}) {
  const posterTex = useMemo(
    () =>
      getBirthdayPosterTexture(
        sisterName,
        birthdayDate,
        PHASE_TWO_CONFIG.birthdayPoster.heading
      ),
    [sisterName, birthdayDate]
  );

  return (
    <group
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Subtle wooden frame backing */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.66, 1.14, 0.04]} />
        <meshStandardMaterial color="#6e4b36" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[1.56, 1.04]} />
        <meshStandardMaterial map={posterTex} roughness={0.62} />
      </mesh>
    </group>
  );
}
