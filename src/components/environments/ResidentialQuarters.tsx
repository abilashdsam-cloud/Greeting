"use client";

import { useMemo } from "react";
import { DustParticles } from "@/components/cinematic/AtmosphericEffects";
import { getPlasterWallTexture, getTerracottaRoofTexture, getWoodTexture } from "@/lib/textures";
import { BirthdayPosterProp } from "./PhaseTwoProps";
import { TropicalTree } from "./SchoolProps";

interface ResidentialQuartersProps {
  dreamMode?: boolean;
  onPosterClick?: () => void;
  children?: React.ReactNode;
}

/**
 * Reusable residential quarters environment for Scene 18 (I Saw Your House)
 * and the soft dreamlike courtyard glimpse in Scene 19.
 * Provisional architecture kept cleanly configurable.
 */
export function ResidentialQuarters({
  dreamMode = false,
  onPosterClick,
  children,
}: ResidentialQuartersProps) {
  const wallCream = useMemo(() => getPlasterWallTexture("#efe2cb", "#d6c3a4"), []);
  const wallSage = useMemo(() => getPlasterWallTexture("#dce3d5", "#bfccb4"), []);
  const roofTex = useMemo(() => getTerracottaRoofTexture(), []);
  const doorTex = useMemo(() => getWoodTexture("door"), []);

  const sky = dreamMode ? "#f9e0b8" : "#dce8f2";

  return (
    <group>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 16, 42]} />

      <hemisphereLight args={[sky, "#6b6350", dreamMode ? 0.95 : 0.85]} />
      <directionalLight
        position={[-8, 9, 7]}
        color={dreamMode ? "#ffe4ab" : "#ffe8bf"}
        intensity={dreamMode ? 2.6 : 2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Lush residential compound ground */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[42, 32]} />
        <meshStandardMaterial color="#8d9e70" roughness={0.95} />
      </mesh>

      {/* Internal paved road & pedestrian pathway */}
      <mesh position={[0, 0.015, 2.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 3.2]} />
        <meshStandardMaterial color="#8a857e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.02, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 1.4]} />
        <meshStandardMaterial color="#d2c7b4" roughness={0.86} />
      </mesh>

      {/* Compound entrance archway piers */}
      {[-3.4, 3.4].map((x) => (
        <group key={`pier-${x}`} position={[x, 0, 5.2]}>
          <mesh position={[0, 1.35, 0]} castShadow>
            <boxGeometry args={[0.7, 2.7, 0.7]} />
            <meshStandardMaterial color="#e6dac4" roughness={0.86} />
          </mesh>
          <mesh position={[0, 2.8, 0]}>
            <boxGeometry args={[0.88, 0.22, 0.88]} />
            <meshStandardMaterial color="#b36544" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Low compound boundary wall */}
      {[-7.2, 7.2].map((x) => (
        <mesh key={`wall-${x}`} position={[x, 0.65, 5.2]} castShadow>
          <boxGeometry args={[6.9, 1.3, 0.35]} />
          <meshStandardMaterial color="#e4d6bf" roughness={0.9} />
        </mesh>
      ))}

      {/* Song's House Exterior (center-front quarters unit) */}
      <group position={[0, 0, -2.5]}>
        <mesh position={[0, 2.2, -1.6]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 4.4, 4.2]} />
          <meshStandardMaterial map={wallCream} roughness={0.88} />
        </mesh>
        {/* Subtle porch overhang */}
        <mesh position={[0, 3.0, 0.95]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[7.6, 0.16, 1.8]} />
          <meshStandardMaterial map={roofTex} roughness={0.82} />
        </mesh>
        {/* Front wooden door */}
        <mesh position={[-1.4, 1.25, 0.54]}>
          <boxGeometry args={[1.3, 2.5, 0.12]} />
          <meshStandardMaterial map={doorTex} roughness={0.72} />
        </mesh>
        {/* Front window */}
        <mesh position={[1.45, 1.95, 0.55]}>
          <boxGeometry args={[1.35, 1.15, 0.1]} />
          <meshStandardMaterial color="#4e697d" metalness={0.3} roughness={0.28} />
        </mesh>
        {/* Low garden gate */}
        <mesh position={[-1.4, 0.58, 2.4]}>
          <boxGeometry args={[1.6, 1.15, 0.08]} />
          <meshStandardMaterial color="#4a382c" roughness={0.7} />
        </mesh>
        {/* Customizable Birthday Poster displayed outside Song's house */}
        <BirthdayPosterProp position={[1.45, 1.85, 0.62]} onClick={onPosterClick} />
      </group>

      {/* Neighbouring residential quarters units for authentic street context */}
      <group position={[-8.8, 0, -3.2]}>
        <mesh position={[0, 2.0, -1.4]} castShadow>
          <boxGeometry args={[6.4, 4.0, 3.8]} />
          <meshStandardMaterial map={wallSage} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.9, 0.8]}>
          <boxGeometry args={[6.6, 0.14, 1.2]} />
          <meshStandardMaterial map={roofTex} />
        </mesh>
      </group>
      <group position={[8.8, 0, -3.2]}>
        <mesh position={[0, 2.0, -1.4]} castShadow>
          <boxGeometry args={[6.4, 4.0, 3.8]} />
          <meshStandardMaterial map={wallSage} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.9, 0.8]}>
          <boxGeometry args={[6.6, 0.14, 1.2]} />
          <meshStandardMaterial map={roofTex} />
        </mesh>
      </group>

      {/* Trees and greenery */}
      <TropicalTree position={[-5.4, 0, 1.6]} scale={1.1} variant="green" />
      <TropicalTree position={[5.6, 0, 1.9]} scale={1.05} variant="gulmohar" />
      <TropicalTree position={[-10.5, 0, 2.8]} scale={0.95} variant="gulmohar" />

      <DustParticles
        count={dreamMode ? 110 : 55}
        spread={[18, 4.0, 10]}
        origin={[0, 2.0, 0]}
        color={dreamMode ? "#ffe8ae" : "#fff1cf"}
        size={dreamMode ? 0.09 : 0.065}
      />

      {children}
    </group>
  );
}
