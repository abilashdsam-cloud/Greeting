"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getMaroonMicroCheckTexture } from "@/lib/textures";
import { UNIFORM_PALETTE } from "@/data/crowd";

export type CrowdActivity =
  | "sitting"
  | "writing"
  | "reading"
  | "talking"
  | "walking"
  | "playing"
  | "applauding";

export type CrowdHairStyle = "short" | "curly" | "twinBraids" | "ponytail" | "bob";

interface CrowdCharacterProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  gender: "boy" | "girl" | "man" | "woman";
  heightScale?: number;
  skinTone?: string;
  hairStyle?: CrowdHairStyle;
  ribbonColor?: string;
  activity: CrowdActivity;
  animOffset?: number;
  detail?: "mid" | "far";
  isAdult?: boolean;
  outfitColorTop?: string;
  outfitColorBottom?: string;
  hasBag?: boolean;
  bagColor?: string;
  walkRangeX?: number;
  walkSpeed?: number;
}

// Shared module-level geometries for low draw-overhead & memory reuse across 30–60 crowd characters
const SHARED_GEO = {
  torso: new THREE.CapsuleGeometry(0.155, 0.22, 4, 10),
  head: new THREE.SphereGeometry(0.215, 14, 12),
  hairCap: new THREE.SphereGeometry(0.224, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
  arm: new THREE.CapsuleGeometry(0.048, 0.22, 4, 8),
  leg: new THREE.CapsuleGeometry(0.062, 0.22, 4, 8),
  skirt: new THREE.ConeGeometry(0.255, 0.34, 12),
  shorts: new THREE.BoxGeometry(0.3, 0.2, 0.21),
  braid: new THREE.CapsuleGeometry(0.036, 0.22, 3, 6),
  bag: new THREE.BoxGeometry(0.24, 0.3, 0.14),
  eye: new THREE.SphereGeometry(0.022, 6, 6),
  saree: new THREE.CylinderGeometry(0.175, 0.27, 0.65, 10),
  farBody: new THREE.CylinderGeometry(0.15, 0.2, 0.55, 8),
};

const DARK_EYE_MAT = new THREE.MeshBasicMaterial({ color: "#1d1410" });
const HAIR_MAT = new THREE.MeshStandardMaterial({ color: "#1c1614", roughness: 0.88 });
const KHAKI_MAT = new THREE.MeshStandardMaterial({ color: UNIFORM_PALETTE.bottomKhaki, roughness: 0.78 });
const BELT_MAT = new THREE.MeshStandardMaterial({ color: UNIFORM_PALETTE.beltBrown, roughness: 0.7 });

/**
 * Optimized shared-geometry supporting character with LOD, frustum culling,
 * animation timing variations, and authentic maroon micro-check school uniform.
 */
export function CrowdCharacter({
  position,
  rotation = [0, 0, 0],
  gender,
  heightScale = 0.88,
  skinTone = "#c48a60",
  hairStyle = "short",
  ribbonColor = "#c84b5c",
  activity,
  animOffset = 0,
  detail = "mid",
  isAdult = false,
  outfitColorTop,
  outfitColorBottom,
  hasBag = false,
  bagColor = "#3c5473",
  walkRangeX = 0,
  walkSpeed = 0.55,
}: CrowdCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const laRef = useRef<THREE.Group>(null);
  const raRef = useRef<THREE.Group>(null);
  const llRef = useRef<THREE.Group>(null);
  const rlRef = useRef<THREE.Group>(null);
  const frameCounter = useRef(0);

  const checkTex = useMemo(() => getMaroonMicroCheckTexture(), []);

  const shirtMat = useMemo(() => {
    if (outfitColorTop) {
      return new THREE.MeshStandardMaterial({ color: outfitColorTop, roughness: 0.68 });
    }
    return new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.72 });
  }, [checkTex, outfitColorTop]);

  const bottomMat = useMemo(() => {
    if (outfitColorBottom) {
      return new THREE.MeshStandardMaterial({ color: outfitColorBottom, roughness: 0.72 });
    }
    return KHAKI_MAT;
  }, [outfitColorBottom]);

  const skinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: skinTone, roughness: 0.68 }), [skinTone]);

  useFrame(({ clock }) => {
    // Reduced animation update frequency for distant LOD characters
    frameCounter.current++;
    if (detail === "far" && frameCounter.current % 3 !== 0) return;

    const t = clock.getElapsedTime() + animOffset;

    if (rootRef.current && activity === "walking" && walkRangeX > 0) {
      const cycle = Math.sin(t * walkSpeed);
      rootRef.current.position.x = position[0] + cycle * walkRangeX;
      const dir = Math.cos(t * walkSpeed) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      rootRef.current.rotation.y = dir;
    }

    const body = bodyRef.current;
    const head = headRef.current;
    if (!body || !head) return;

    if (detail === "far") {
      body.position.y = activity === "applauding" ? Math.abs(Math.sin(t * 7)) * 0.03 : Math.sin(t * 1.4) * 0.015;
      head.rotation.y = Math.sin(t * 0.8) * 0.14;
      if (laRef.current && raRef.current && activity === "applauding") {
        laRef.current.rotation.x = -1.6 + Math.sin(t * 11) * 0.2;
        raRef.current.rotation.x = -1.6 + Math.sin(t * 11) * 0.2;
      }
      return;
    }

    const la = laRef.current;
    const ra = raRef.current;
    const ll = llRef.current;
    const rl = rlRef.current;
    if (!la || !ra || !ll || !rl) return;

    let bodyY = 0;
    let headX = 0;
    let headY = Math.sin(t * 0.75) * 0.18;
    let laX = 0.08, laZ = 0.14;
    let raX = 0.08, raZ = -0.14;
    let llX = 0, rlX = 0;

    switch (activity) {
      case "sitting":
        bodyY = -0.22 + Math.sin(t * 1.6) * 0.01;
        llX = -1.42;
        rlX = -1.42;
        laX = -0.58;
        raX = -0.58;
        headY = Math.sin(t * 0.6) * 0.22;
        break;
      case "writing":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        laX = -0.82;
        raX = -0.95 + Math.sin(t * 5.4) * 0.08;
        raZ = -0.12 + Math.cos(t * 4.2) * 0.06;
        headX = 0.24;
        headY = Math.sin(t * 1.1) * 0.08;
        break;
      case "reading":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        laX = -1.05;
        raX = -1.05;
        laZ = -0.2;
        raZ = 0.2;
        headX = 0.2;
        headY = Math.sin(t * 0.9) * 0.12;
        break;
      case "talking":
        bodyY = -0.22 + Math.sin(t * 2.1) * 0.01;
        llX = -1.42;
        rlX = -1.42;
        headY = Math.sin(t * 1.8) * 0.35;
        headX = Math.sin(t * 3.8) * 0.07;
        raX = -0.7 + Math.sin(t * 3.2) * 0.22;
        raZ = -0.28;
        break;
      case "walking": {
        const w = Math.sin(t * 5.8);
        bodyY = Math.abs(w) * 0.035;
        laX = w * 0.5;
        raX = -w * 0.5;
        llX = -w * 0.5;
        rlX = w * 0.5;
        headY = Math.sin(t * 1.5) * 0.1;
        break;
      }
      case "playing": {
        const b = Math.abs(Math.sin(t * 4.8));
        bodyY = b * 0.08;
        laZ = 0.65 + Math.sin(t * 4.8) * 0.35;
        raZ = -0.65 - Math.sin(t * 4.8) * 0.35;
        llX = Math.sin(t * 4.8) * 0.28;
        rlX = -Math.sin(t * 4.8) * 0.28;
        headY = Math.sin(t * 2.4) * 0.25;
        break;
      }
      case "applauding": {
        const clap = Math.sin(t * 10.5);
        bodyY = -0.22 + Math.abs(clap) * 0.015;
        llX = -1.42;
        rlX = -1.42;
        laX = -1.35;
        raX = -1.35;
        laZ = -0.45 + clap * 0.18;
        raZ = 0.45 - clap * 0.18;
        headX = -0.06;
        break;
      }
    }

    body.position.y = bodyY;
    head.rotation.set(headX, headY, 0);
    la.rotation.set(laX, 0, laZ);
    ra.rotation.set(raX, 0, raZ);
    ll.rotation.set(llX, 0, 0);
    rl.rotation.set(rlX, 0, 0);
  });

  const isGirlOrWoman = gender === "girl" || gender === "woman";

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={heightScale} frustumCulled>
      <group ref={bodyRef}>
        {detail === "far" ? (
          <>
            <mesh geometry={SHARED_GEO.farBody} material={shirtMat} position={[0, 0.62, 0]} frustumCulled />
            <group ref={laRef} position={[-0.2, 0.82, 0]}>
              <mesh geometry={SHARED_GEO.arm} material={shirtMat} position={[0, -0.14, 0]} />
            </group>
            <group ref={raRef} position={[0.2, 0.82, 0]}>
              <mesh geometry={SHARED_GEO.arm} material={shirtMat} position={[0, -0.14, 0]} />
            </group>
          </>
        ) : (
          <>
            {/* Legs */}
            <group ref={llRef} position={[-0.095, 0.43, 0]}>
              <mesh geometry={SHARED_GEO.leg} material={skinMat} position={[0, -0.17, 0]} />
            </group>
            <group ref={rlRef} position={[0.095, 0.43, 0]}>
              <mesh geometry={SHARED_GEO.leg} material={skinMat} position={[0, -0.17, 0]} />
            </group>

            {/* Bottoms: khaki skirt / khaki shorts / adult saree */}
            {isAdult && gender === "woman" ? (
              <mesh geometry={SHARED_GEO.saree} material={bottomMat} position={[0, 0.4, 0]} />
            ) : isGirlOrWoman ? (
              <mesh geometry={SHARED_GEO.skirt} material={bottomMat} position={[0, 0.47, 0]} />
            ) : (
              <mesh geometry={SHARED_GEO.shorts} material={bottomMat} position={[0, 0.46, 0]} />
            )}

            {/* Shirt torso with maroon micro-check uniform texture */}
            <mesh geometry={SHARED_GEO.torso} material={shirtMat} position={[0, 0.72, 0]} castShadow />
            {!outfitColorTop && (
              <mesh material={BELT_MAT} position={[0, 0.56, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 0.036, 12]} />
              </mesh>
            )}

            {/* Arms */}
            <group ref={laRef} position={[-0.21, 0.84, 0]}>
              <mesh geometry={SHARED_GEO.arm} material={shirtMat} position={[0, -0.14, 0]} />
            </group>
            <group ref={raRef} position={[0.21, 0.84, 0]}>
              <mesh geometry={SHARED_GEO.arm} material={shirtMat} position={[0, -0.14, 0]} />
            </group>

            {hasBag && (
              <mesh geometry={SHARED_GEO.bag} position={[0, 0.72, -0.19]}>
                <meshStandardMaterial color={bagColor} roughness={0.82} />
              </mesh>
            )}
          </>
        )}

        {/* Head */}
        <group ref={headRef} position={[0, detail === "far" ? 1.08 : 1.14, 0]}>
          <mesh geometry={SHARED_GEO.head} material={skinMat} />
          <mesh geometry={SHARED_GEO.hairCap} material={HAIR_MAT} position={[0, 0.04, -0.025]} />
          {/* Simple expressive eyes for mid-LOD */}
          {detail === "mid" && (
            <>
              <mesh geometry={SHARED_GEO.eye} material={DARK_EYE_MAT} position={[-0.072, 0.01, 0.195]} />
              <mesh geometry={SHARED_GEO.eye} material={DARK_EYE_MAT} position={[0.072, 0.01, 0.195]} />
            </>
          )}
          {hairStyle === "twinBraids" && detail === "mid" && (
            <>
              <mesh geometry={SHARED_GEO.braid} material={HAIR_MAT} position={[-0.19, -0.09, -0.06]} rotation={[0.1, 0, 0.2]} />
              <mesh geometry={SHARED_GEO.braid} material={HAIR_MAT} position={[0.19, -0.09, -0.06]} rotation={[0.1, 0, -0.2]} />
              <mesh position={[-0.18, 0.02, -0.04]}>
                <sphereGeometry args={[0.036, 6, 6]} />
                <meshStandardMaterial color={ribbonColor} />
              </mesh>
              <mesh position={[0.18, 0.02, -0.04]}>
                <sphereGeometry args={[0.036, 6, 6]} />
                <meshStandardMaterial color={ribbonColor} />
              </mesh>
            </>
          )}
          {hairStyle === "ponytail" && detail === "mid" && (
            <mesh geometry={SHARED_GEO.braid} material={HAIR_MAT} position={[0, -0.02, -0.22]} rotation={[-0.4, 0, 0]} />
          )}
        </group>
      </group>
    </group>
  );
}
