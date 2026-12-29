"use client";

import { useMemo } from "react";
import { getPlasterWallTexture, getTerrazzoFloorTexture, getWoodTexture } from "@/lib/textures";

export function HomeLivingRoom({
  mood = "evening",
  children,
}: {
  mood?: "evening" | "melancholy";
  children?: React.ReactNode;
}) {
  const wallTex = useMemo(() => getPlasterWallTexture("#e3d0b5", "#cbb493"), []);
  const floorTex = useMemo(() => getTerrazzoFloorTexture("#c2b19a"), []);
  const wood = useMemo(() => getWoodTexture("dark"), []);

  const isCool = mood === "melancholy";

  return (
    <group>
      <color attach="background" args={[isCool ? "#1e2430" : "#2b1f18"]} />
      <fog attach="fog" args={[isCool ? "#1e2430" : "#2b1f18", 10, 24]} />

      <ambientLight color={isCool ? "#7e8ea3" : "#e8c49a"} intensity={isCool ? 0.45 : 0.52} />
      <pointLight
        position={[2.4, 2.2, -1.5]}
        color={isCool ? "#c6d4e6" : "#ffcb7f"}
        intensity={isCool ? 1.8 : 3.2}
        distance={10}
      />
      <directionalLight
        position={[-4, 4, 4]}
        color={isCool ? "#a6b8ce" : "#ffd6a0"}
        intensity={isCool ? 0.65 : 1.0}
      />

      {/* Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial map={floorTex} roughness={0.82} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 2.2, -3.5]} receiveShadow>
        <boxGeometry args={[12, 4.4, 0.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.94} />
      </mesh>
      {/* Window looking out to dusk */}
      <group position={[-2.6, 2.25, -3.36]}>
        <mesh>
          <boxGeometry args={[2.0, 1.5, 0.08]} />
          <meshStandardMaterial map={wood} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.76, 1.26]} />
          <meshBasicMaterial color={isCool ? "#3e4e63" : "#5e433c"} />
        </mesh>
      </group>
      {/* Warm sofa */}
      <group position={[0.4, 0, -2.0]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.4, 0.95]} />
          <meshStandardMaterial color="#6e4234" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.92, -0.38]} castShadow>
          <boxGeometry args={[2.6, 0.72, 0.22]} />
          <meshStandardMaterial color="#5d362a" roughness={0.88} />
        </mesh>
        <mesh position={[-1.22, 0.65, 0]}>
          <boxGeometry args={[0.18, 0.5, 0.95]} />
          <meshStandardMaterial color="#5d362a" roughness={0.88} />
        </mesh>
        <mesh position={[1.22, 0.65, 0]}>
          <boxGeometry args={[0.18, 0.5, 0.95]} />
          <meshStandardMaterial color="#5d362a" roughness={0.88} />
        </mesh>
      </group>
      {/* Side table + glowing warm lamp */}
      <group position={[2.4, 0, -1.9]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.7, 0.9, 0.6]} />
          <meshStandardMaterial map={wood} roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.04, 0.07, 0.35, 10]} />
          <meshStandardMaterial color="#b58d46" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <coneGeometry args={[0.28, 0.32, 16, 1, true]} />
          <meshStandardMaterial
            color="#f5dcab"
            emissive={isCool ? "#a6b8ce" : "#ffc76d"}
            emissiveIntensity={0.95}
          />
        </mesh>
      </group>

      {children}
    </group>
  );
}
