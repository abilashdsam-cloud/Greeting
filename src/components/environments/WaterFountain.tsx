"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getWaterTexture } from "@/lib/textures";

/**
 * Modern South Indian school courtyard water fountain with tiered stone basins,
 * shimmering water surface, and animated arcing water droplets.
 */
export function WaterFountain({ position = [3.6, 0, 2.2] }: { position?: [number, number, number] }) {
  const waterTex = useMemo(() => getWaterTexture(), []);
  const waterMeshRef = useRef<THREE.Mesh>(null);
  const dropletsRef = useRef<THREE.Group>(null);

  const jetSpecs = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        angle: (i / 12) * Math.PI * 2,
        phase: (i % 3) * 0.33,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterMeshRef.current) {
      waterMeshRef.current.rotation.z = t * 0.14;
    }
    if (dropletsRef.current) {
      dropletsRef.current.children.forEach((child, i) => {
        const spec = jetSpecs[i];
        const p = (t * 1.15 + spec.phase) % 1;
        const r = 0.08 + p * 0.85;
        const y = 1.05 + Math.sin(p * Math.PI) * 0.58 - p * 0.68;
        child.position.set(Math.cos(spec.angle) * r, y, Math.sin(spec.angle) * r);
      });
    }
  });

  return (
    <group position={position}>
      {/* Circular stone outer basin rim */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.55, 1.48, 0.48, 28]} />
        <meshStandardMaterial color="#d8cec0" roughness={0.78} />
      </mesh>
      {/* Inner recessed basin top lip */}
      <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.48, 0.1, 10, 28]} />
        <meshStandardMaterial color="#ebe2d4" roughness={0.7} />
      </mesh>
      {/* Shimmering blue water plane */}
      <mesh ref={waterMeshRef} position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.38, 28]} />
        <meshStandardMaterial
          map={waterTex}
          roughness={0.16}
          metalness={0.18}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Center pedestal */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.34, 0.7, 16]} />
        <meshStandardMaterial color="#dfd6c8" roughness={0.75} />
      </mesh>
      {/* Upper bowl */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.24, 0.2, 20]} />
        <meshStandardMaterial color="#ebe2d4" roughness={0.72} />
      </mesh>
      {/* Center finial spout */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.07, 0.12, 0.24, 12]} />
        <meshStandardMaterial color="#b9b0a2" roughness={0.6} />
      </mesh>
      {/* Animated sparkling water droplets arcing down */}
      <group ref={dropletsRef}>
        {jetSpecs.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshBasicMaterial color="#e0f7ff" transparent opacity={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
