"use client";

import { useMemo } from "react";
import { getPlasterWallTexture, getTerracottaRoofTexture } from "@/lib/textures";
import { DustParticles } from "@/components/cinematic/AtmosphericEffects";
import { TropicalTree } from "./SchoolProps";

export function YogaGround({
  highlightedBatch = null,
  onSelectBatch,
  children,
}: {
  highlightedBatch?: "original" | "song" | null;
  onSelectBatch?: (batch: "original" | "song") => void;
  children?: React.ReactNode;
}) {
  const wallTex = useMemo(() => getPlasterWallTexture("#efdec0", "#d4b98d"), []);
  const roofTex = useMemo(() => getTerracottaRoofTexture(), []);

  return (
    <group>
      <color attach="background" args={["#d7e7f0"]} />
      <fog attach="fog" args={["#dce6e0", 16, 38]} />

      <hemisphereLight args={["#e6f0f5", "#6a7b50", 0.9]} />
      <directionalLight
        position={[-6, 9, 6]}
        color="#ffe6b2"
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Courtyard ground */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 24]} />
        <meshStandardMaterial color="#8fa368" roughness={0.95} />
      </mesh>
      {/* Stone-paved central yoga courtyard */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 7.5]} />
        <meshStandardMaterial color="#d2c3a8" roughness={0.88} />
      </mesh>

      {/* School veranda behind the yoga ground */}
      <mesh position={[0, 2.2, -5.8]}>
        <boxGeometry args={[16, 4.4, 2]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.1, -4.1]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[16.5, 0.18, 2.6]} />
        <meshStandardMaterial map={roofTex} roughness={0.82} />
      </mesh>

      {/* Batch 1 (Boy's original assigned batch - left) */}
      <group
        position={[-2.9, 0.025, 0.2]}
        onClick={(e) => {
          if (onSelectBatch) {
            e.stopPropagation();
            onSelectBatch("original");
          }
        }}
      >
        {[-1.0, 0, 1.0].map((x) => (
          <mesh key={x} position={[x, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.78, 1.45]} />
            <meshStandardMaterial
              color="#4f6e8d"
              emissive={highlightedBatch === "original" ? "#90b5db" : "#000000"}
              emissiveIntensity={highlightedBatch === "original" ? 0.25 : 0}
              roughness={0.85}
            />
          </mesh>
        ))}
      </group>

      {/* Divider rope/chalk line clearly separating the two batches */}
      <mesh position={[0, 0.03, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, 3.8]} />
        <meshBasicMaterial color="#f5efe0" />
      </mesh>

      {/* Batch 2 (Song's batch - right) */}
      <group
        position={[2.9, 0.025, 0.2]}
        onClick={(e) => {
          if (onSelectBatch) {
            e.stopPropagation();
            onSelectBatch("song");
          }
        }}
      >
        {[-1.0, 0, 1.0].map((x) => (
          <mesh key={x} position={[x, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.78, 1.45]} />
            <meshStandardMaterial
              color="#b85b52"
              emissive={highlightedBatch === "song" ? "#ffd08a" : "#000000"}
              emissiveIntensity={highlightedBatch === "song" ? 0.3 : 0}
              roughness={0.85}
            />
          </mesh>
        ))}
      </group>

      <TropicalTree position={[-7.5, 0, -2.5]} scale={1.1} variant="gulmohar" />
      <TropicalTree position={[7.4, 0, -2.1]} scale={1.0} variant="green" />
      <DustParticles count={60} spread={[12, 3.5, 6]} origin={[0, 1.8, 0]} color="#fff0c2" />

      {children}
    </group>
  );
}
