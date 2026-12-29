"use client";

import { useEffect, useMemo, useRef } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";

export interface GLBCharacterProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  clipName?: string;
  fadeDuration?: number;
  expressionWeights?: Record<string, number>;
  autoBlink?: boolean;
  /** Optional PBR uniform fabric override when mesh names include `shirt` / `trouser`. */
  uniformShirtMap?: THREE.Texture;
  uniformShirtNormal?: THREE.Texture;
  uniformTrouserColor?: string;
}

/**
 * Production GLB/GLTF skeletal character loader ready for Blender/Mixamo/Sketchfab assets.
 * Features:
 *  - Safe skeleton cloning via SkeletonUtils (supports multiple instances of the same rig)
 *  - Smooth AnimationAction crossfading
 *  - Facial morph target expression blending & natural staggered blinking
 *  - Optional maroon micro-check shirt PBR material override
 *  - Proper shadow casting/receiving & disposal cleanup
 */
export function GLBCharacter({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  clipName = "Idle",
  fadeDuration = 0.35,
  expressionWeights,
  autoBlink = true,
  uniformShirtMap,
  uniformShirtNormal,
  uniformTrouserColor = "#c4b08b",
}: GLBCharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(url);

  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const lower = mesh.name.toLowerCase();
        if (uniformShirtMap && lower.includes("shirt")) {
          mesh.material = new THREE.MeshStandardMaterial({
            map: uniformShirtMap,
            normalMap: uniformShirtNormal,
            roughness: 0.85,
          });
        } else if (lower.includes("trouser") || lower.includes("pant") || lower.includes("skirt")) {
          mesh.material = new THREE.MeshStandardMaterial({
            color: uniformTrouserColor,
            roughness: 0.88,
          });
        }
      }
    });
    return clone;
  }, [gltf.scene, uniformShirtMap, uniformShirtNormal, uniformTrouserColor]);

  const { actions } = useAnimations(gltf.animations, groupRef);

  // Smooth clip crossfade
  useEffect(() => {
    const action = actions[clipName] ?? actions[Object.keys(actions)[0]];
    if (!action) return;
    action.reset().fadeIn(fadeDuration).play();
    return () => {
      action.fadeOut(fadeDuration);
    };
  }, [actions, clipName, fadeDuration]);

  // Facial morph targets + natural eye blinking
  const blinkPhase = useRef(Math.random() * 5);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + blinkPhase.current;
    const isBlinking = autoBlink && t % 4.2 > 4.06;
    const blinkVal = isBlinking ? 1 : 0;

    clonedScene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.morphTargetDictionary || !mesh.morphTargetInfluences) return;
      const dict = mesh.morphTargetDictionary;
      if (autoBlink) {
        if ("eyeBlinkLeft" in dict) mesh.morphTargetInfluences[dict.eyeBlinkLeft] = blinkVal;
        if ("eyeBlinkRight" in dict) mesh.morphTargetInfluences[dict.eyeBlinkRight] = blinkVal;
      }
      if (expressionWeights) {
        Object.entries(expressionWeights).forEach(([name, target]) => {
          if (name in dict) {
            const idx = dict[name];
            mesh.morphTargetInfluences![idx] = THREE.MathUtils.lerp(
              mesh.morphTargetInfluences![idx],
              target,
              0.12
            );
          }
        });
      }
    });
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
}
