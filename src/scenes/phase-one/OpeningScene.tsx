"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DustParticles } from "@/components/cinematic/AtmosphericEffects";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { getBookCoverTexture, getBookPageTexture, getWoodTexture } from "@/lib/textures";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

export default function OpeningScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const hasStarted = useStoryStore((s) => s.hasStarted);
  const coverPivotRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.PointLight>(null);

  const woodTex = useMemo(() => getWoodTexture("dark"), []);
  const coverTex = useMemo(() => getBookCoverTexture(), []);
  const leftPageTex = useMemo(() => getBookPageTexture("left"), []);
  const rightPageTex = useMemo(() => getBookPageTexture("right"), []);

  // Gentle cinematic push-in towards the vintage storybook
  const progress = Math.min(1, elapsed / 12);
  const targetPos: [number, number, number] = hasStarted
    ? [0, 1.35, 0.85]
    : [Math.sin(elapsed * 0.18) * 0.28, 2.35 - progress * 0.55, 4.4 - progress * 1.15];
  const lookAt: [number, number, number] = hasStarted ? [0, 0.22, 0] : [0, 0.25, 0];

  useCinematicCamera({
    position: targetPos,
    target: lookAt,
    fov: hasStarted ? 44 : 38,
    duration: hasStarted ? 1.45 : 2.2,
    reducedMotion,
    subtleDrift: reducedMotion ? 0 : 0.05,
  });

  useFrame(() => {
    if (coverPivotRef.current) {
      const targetRot = hasStarted ? -2.72 : 0;
      coverPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        coverPivotRef.current.rotation.z,
        targetRot,
        0.045
      );
    }
    if (glowRef.current) {
      const targetIntensity = hasStarted ? 6.5 : 1.1;
      glowRef.current.intensity = THREE.MathUtils.lerp(
        glowRef.current.intensity,
        targetIntensity,
        0.05
      );
    }
  });

  return (
    <group>
      <color attach="background" args={["#0a0705"]} />
      <fog attach="fog" args={["#0a0705", 5, 15]} />

      <ambientLight color="#3b2819" intensity={0.42} />
      <spotLight
        position={[-1.8, 4.2, 2.2]}
        angle={0.58}
        penumbra={0.85}
        intensity={4.2}
        color="#ffd89a"
        castShadow
      />
      <pointLight
        ref={glowRef}
        position={[0, 0.65, 0]}
        color="#ffcf7a"
        intensity={1.1}
        distance={7}
      />

      {/* Dark vintage wooden table */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[14, 0.22, 9]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} />
      </mesh>

      {/* Vintage leather-bound storybook */}
      <group position={[0, 0.02, 0]} rotation={[0, -0.14, 0]}>
        {/* Back leather board */}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.08, 2.22]} />
          <meshStandardMaterial color="#341510" roughness={0.72} />
        </mesh>

        {/* Cream page block */}
        <mesh position={[0.02, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.16, 2.1]} />
          <meshStandardMaterial color="#eee0c2" roughness={0.88} />
        </mesh>

        {/* Right inner page surface (revealed when opened) */}
        <mesh position={[0.02, 0.223, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.52, 2.06]} />
          <meshStandardMaterial map={rightPageTex} roughness={0.86} />
        </mesh>

        {/* Spine */}
        <mesh position={[-0.81, 0.14, 0]}>
          <boxGeometry args={[0.09, 0.28, 2.24]} />
          <meshStandardMaterial color="#2a100c" roughness={0.7} />
        </mesh>

        {/* Gold silk ribbon bookmark */}
        <mesh position={[0.25, 0.12, 1.15]} rotation={[0.08, 0.12, 0]}>
          <boxGeometry args={[0.08, 0.015, 0.55]} />
          <meshStandardMaterial color="#c99344" roughness={0.45} metalness={0.2} />
        </mesh>

        {/* Hinged front cover with gold embossed title */}
        <group ref={coverPivotRef} position={[-0.78, 0.24, 0]}>
          <mesh position={[0.8, 0.025, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.06, 2.22]} />
            <meshStandardMaterial color="#3b1812" roughness={0.68} />
          </mesh>
          {/* Embossed front cover artwork */}
          <mesh position={[0.8, 0.058, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.62, 2.18]} />
            <meshStandardMaterial map={coverTex} roughness={0.55} metalness={0.18} />
          </mesh>
          {/* Inner left page artwork */}
          <mesh position={[0.8, -0.008, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
            <planeGeometry args={[1.52, 2.06]} />
            <meshStandardMaterial map={leftPageTex} roughness={0.86} />
          </mesh>
        </group>
      </group>

      {/* Vintage brass fountain pen beside the book */}
      <group position={[1.45, 0.06, 0.55]} rotation={[0, 0.35, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.032, 0.028, 1.05, 12]} />
          <meshStandardMaterial color="#2b1f18" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.54, 0]}>
          <coneGeometry args={[0.028, 0.14, 10]} />
          <meshStandardMaterial color="#e0be70" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* Subtle warm desk lamp silhouette on left */}
      <group position={[-2.25, 0.02, -0.9]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.28, 0.34, 0.12, 20]} />
          <meshStandardMaterial color="#8f6c34" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 1.1, 10]} />
          <meshStandardMaterial color="#9e7a3c" metalness={0.78} roughness={0.3} />
        </mesh>
        <mesh position={[0.18, 1.15, 0.12]} rotation={[0.2, 0, -0.45]}>
          <coneGeometry args={[0.38, 0.38, 18, 1, true]} />
          <meshStandardMaterial
            color="#d89d4e"
            emissive="#ffca72"
            emissiveIntensity={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Floating golden particles */}
      <DustParticles count={140} spread={[8.5, 4.2, 6.5]} origin={[0, 1.4, 0]} color="#f8d88e" size={0.075} speed={0.22} />
    </group>
  );
}
