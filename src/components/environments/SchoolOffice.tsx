"use client";

import { useMemo } from "react";
import { getDoorSignTexture, getPlasterWallTexture, getTerrazzoFloorTexture, getWoodTexture } from "@/lib/textures";

export function SchoolOffice({ children }: { children?: React.ReactNode }) {
  const wallTex = useMemo(() => getPlasterWallTexture("#ebe0c6", "#d2be98"), []);
  const floorTex = useMemo(() => getTerrazzoFloorTexture("#c9bba2"), []);
  const wood = useMemo(() => getWoodTexture("dark"), []);
  const signTex = useMemo(() => getDoorSignTexture("SCHOOL OFFICE", "Section Transfer Approved", "#f0c874"), []);

  return (
    <group>
      <color attach="background" args={["#eedab5"]} />
      <hemisphereLight args={["#f7e8cb", "#6b553b", 0.8]} />
      <directionalLight position={[-5, 6, 5]} color="#ffe2a8" intensity={2.0} castShadow />

      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 9]} />
        <meshStandardMaterial map={floorTex} roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.2, -3.5]} receiveShadow>
        <boxGeometry args={[10, 4.4, 0.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.92} />
      </mesh>
      <mesh position={[0, 2.95, -3.38]}>
        <planeGeometry args={[2.5, 1.05]} />
        <meshStandardMaterial map={signTex} roughness={0.65} />
      </mesh>
      {/* Teak principal/office desk */}
      <group position={[0, 0, -1.6]}>
        <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.1, 1.05]} />
          <meshStandardMaterial map={wood} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[2.25, 0.8, 0.92]} />
          <meshStandardMaterial map={wood} roughness={0.72} />
        </mesh>
        {/* Official register book */}
        <mesh position={[0.1, 0.9, 0.1]} rotation={[0, 0.18, 0]}>
          <boxGeometry args={[0.55, 0.06, 0.4]} />
          <meshStandardMaterial color="#6e2e2a" roughness={0.78} />
        </mesh>
      </group>

      {children}
    </group>
  );
}
