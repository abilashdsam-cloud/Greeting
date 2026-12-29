"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { StylizedCharacter } from "./StylizedCharacter";
import type { AgeStage, ExpressionType, OutfitVariant } from "@/types/character";

interface GroupDanceStageProps {
  /** Number of dancers INCLUDING Song (6–10 recommended, configurable via CROWD_CONFIG). */
  totalDancers: number;
  elapsed: number;
  isOpen: boolean;
  mode: "angel" | "annualDay";
  age?: AgeStage;
  supportingDressColor: string;
  supportingTrimColor: string;
  showSupportingWings?: boolean;
  songOutfit: OutfitVariant;
}

const HAIR_STYLES = ["twinBraids", "ponytail", "bob"] as const;
const SKIN_TONES = ["#c89066", "#d29d72", "#be845a", "#b47c52", "#cb946a"];
const RIBBON_COLORS = ["#f0d894", "#e6c989", "#f5e3b0", "#e2bd7a"];

/**
 * Returns smooth formation target [x, z] for dancer `index` of `total`.
 * Cycles cleanly through:
 *  - 0: V-formation (Song at center front)
 *  - 1: Two staggered horizontal lines
 *  - 2: Wide cultural arc / crescent
 */
function getFormationOffset(
  index: number,
  total: number,
  formationPhase: number,
  isSong: boolean
): [number, number] {
  if (isSong) {
    // Song remains gracefully integrated at center-front of the group across formations
    const zWave = formationPhase === 2 ? -2.25 : formationPhase === 1 ? -2.1 : -2.0;
    return [0, zWave];
  }

  const slot = index; // 1..total-1
  const side = slot % 2 === 1 ? -1 : 1;
  const rank = Math.ceil(slot / 2);

  if (formationPhase === 0) {
    // V-formation fanning behind & beside Song
    return [side * (rank * 1.15), -2.0 - rank * 0.62];
  }
  if (formationPhase === 1) {
    // Two staggered rows
    const row = rank <= 2 ? 0 : 1;
    const x = side * (row === 0 ? rank * 1.38 : (rank - 2) * 1.55 - 0.3);
    const z = row === 0 ? -2.35 : -3.45;
    return [x, z];
  }
  // Wide crescent arc
  const countSide = Math.max(1, (total - 1) / 2);
  const angle = (rank / countSide) * (Math.PI * 0.38) * side;
  const rx = 4.2;
  const rz = 1.9;
  return [Math.sin(angle) * rx, -3.55 + Math.cos(angle) * rz * 0.72];
}

function SupportingDancer({
  index,
  total,
  elapsed,
  isOpen,
  age,
  dressColor,
  trimColor,
  showWings,
  mode,
}: {
  index: number;
  total: number;
  elapsed: number;
  isOpen: boolean;
  age: AgeStage;
  dressColor: string;
  trimColor: string;
  showWings: boolean;
  mode: "angel" | "annualDay";
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const laRef = useRef<THREE.Group>(null);
  const raRef = useRef<THREE.Group>(null);
  const llRef = useRef<THREE.Group>(null);
  const rlRef = useRef<THREE.Group>(null);
  const skirtRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);
  const wingLRef = useRef<THREE.Mesh>(null);
  const wingRRef = useRef<THREE.Mesh>(null);

  const skin = SKIN_TONES[index % SKIN_TONES.length];
  const hair = HAIR_STYLES[index % HAIR_STYLES.length];
  const ribbon = RIBBON_COLORS[index % RIBBON_COLORS.length];
  const scale = (age === "std1" ? 0.89 : 0.82) + ((index % 3) - 1) * 0.025;
  const phaseLag = (index % 2) * 0.25;

  const skinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: skin, roughness: 0.66 }), [skin]);
  const dressMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: dressColor,
        roughness: mode === "angel" ? 0.48 : 0.56,
        emissive: mode === "angel" ? "#fff4dc" : "#000000",
        emissiveIntensity: mode === "angel" ? 0.08 : 0,
      }),
    [dressColor, mode]
  );
  const trimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.42 }), [trimColor]);
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c1614", roughness: 0.88 }), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phaseLag;
    const g = groupRef.current;
    const body = bodyRef.current;
    if (!g || !body) return;

    const formationPhase = Math.floor((elapsed % 24) / 8); // 0 -> 1 -> 2
    const [tx, tz] = getFormationOffset(index, total, formationPhase, false);

    // Smooth formation gliding across stage
    const stepSway = isOpen ? Math.sin(t * 2.2) * 0.22 : 0;
    g.position.x = THREE.MathUtils.lerp(g.position.x, tx + stepSway, 0.035);
    g.position.z = THREE.MathUtils.lerp(g.position.z, tz, 0.035);
    g.position.y = 0.72;

    if (!isOpen) {
      g.rotation.y = 0;
      body.position.y = 0;
      return;
    }

    // Coordinated choreography:
    // - Twirl phase every ~10s
    const inTwirl = (elapsed % 12) > 7.4 && (elapsed % 12) < 9.6;
    const beat = Math.sin(t * 3.8);
    const half = Math.sin(t * 1.9);

    if (inTwirl) {
      g.rotation.y = ((elapsed % 12) - 7.4) * Math.PI * 0.92 * (index % 2 === 0 ? 1 : -1);
    } else {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, half * 0.28, 0.08);
    }

    body.position.y = Math.abs(beat) * 0.065;
    body.rotation.z = half * 0.07;

    if (laRef.current && raRef.current) {
      const waveOffset = index % 2 === 0 ? 0 : Math.PI * 0.45;
      laRef.current.rotation.set(
        -0.35 + Math.cos(t * 3.8 + waveOffset) * 0.28,
        0,
        inTwirl ? 1.75 : 1.35 + Math.sin(t * 3.8 + waveOffset) * 0.7
      );
      raRef.current.rotation.set(
        -0.35 + Math.cos(t * 3.8 + waveOffset + Math.PI) * 0.28,
        0,
        inTwirl ? -1.75 : -1.35 - Math.sin(t * 3.8 + waveOffset + Math.PI) * 0.7
      );
    }
    if (llRef.current && rlRef.current) {
      llRef.current.rotation.x = Math.max(0, beat) * 0.28;
      rlRef.current.rotation.x = Math.max(0, -beat) * 0.28;
    }
    if (skirtRef.current) {
      const flare = inTwirl ? 1.24 : 1 + Math.abs(beat) * 0.14;
      skirtRef.current.scale.set(flare, 1, flare);
      skirtRef.current.rotation.z = half * 0.09;
    }
    if (headRef.current) {
      headRef.current.rotation.z = half * 0.14;
      headRef.current.rotation.y = Math.sin(t * 1.4) * 0.12;
    }
    if (wingLRef.current && wingRRef.current) {
      const flap = Math.sin(t * 2.5) * 0.18;
      wingLRef.current.rotation.y = 0.25 + flap;
      wingRRef.current.rotation.y = -0.25 - flap;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.72, -3.2]} scale={scale}>
      <group ref={bodyRef}>
        <group ref={llRef} position={[-0.09, 0.43, 0]}>
          <mesh material={skinMat} position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.22, 4, 8]} />
          </mesh>
        </group>
        <group ref={rlRef} position={[0.09, 0.43, 0]}>
          <mesh material={skinMat} position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.22, 4, 8]} />
          </mesh>
        </group>

        {/* Flowing frock / costume skirt */}
        <mesh ref={skirtRef} material={dressMat} position={[0, 0.49, 0]} castShadow>
          <coneGeometry args={[0.35, 0.54, 16]} />
        </mesh>
        <mesh material={trimMat} position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.33, 0.35, 0.045, 16]} />
        </mesh>

        {/* Bodice */}
        <mesh material={dressMat} position={[0, 0.73, 0]} castShadow>
          <capsuleGeometry args={[0.155, 0.2, 6, 12]} />
        </mesh>

        {/* Optional angel wings */}
        {showWings && (
          <group position={[0, 0.79, -0.16]}>
            <mesh ref={wingLRef} position={[-0.14, 0.06, -0.02]} rotation={[0, 0.25, 0.26]}>
              <boxGeometry args={[0.38, 0.24, 0.022]} />
              <meshStandardMaterial color="#fffdf8" emissive="#ffeec2" emissiveIntensity={0.2} transparent opacity={0.88} />
            </mesh>
            <mesh ref={wingRRef} position={[0.14, 0.06, -0.02]} rotation={[0, -0.25, -0.26]}>
              <boxGeometry args={[0.38, 0.24, 0.022]} />
              <meshStandardMaterial color="#fffdf8" emissive="#ffeec2" emissiveIntensity={0.2} transparent opacity={0.88} />
            </mesh>
          </group>
        )}

        {/* Arms */}
        <group ref={laRef} position={[-0.21, 0.84, 0]}>
          <mesh material={dressMat} position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.048, 0.2, 4, 8]} />
          </mesh>
          <mesh material={skinMat} position={[0, -0.27, 0]}>
            <sphereGeometry args={[0.052, 8, 8]} />
          </mesh>
        </group>
        <group ref={raRef} position={[0.21, 0.84, 0]}>
          <mesh material={dressMat} position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.048, 0.2, 4, 8]} />
          </mesh>
          <mesh material={skinMat} position={[0, -0.27, 0]}>
            <sphereGeometry args={[0.052, 8, 8]} />
          </mesh>
        </group>

        {/* Head */}
        <group ref={headRef} position={[0, 1.15, 0]}>
          <mesh material={skinMat} castShadow>
            <sphereGeometry args={[0.215, 16, 14]} />
          </mesh>
          <mesh material={hairMat} position={[0, 0.04, -0.025]}>
            <sphereGeometry args={[0.224, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          </mesh>
          {/* Expressive simple smiling eyes & mouth */}
          <mesh position={[-0.072, 0.015, 0.195]}>
            <sphereGeometry args={[0.022, 6, 6]} />
            <meshBasicMaterial color="#1d1410" />
          </mesh>
          <mesh position={[0.072, 0.015, 0.195]}>
            <sphereGeometry args={[0.022, 6, 6]} />
            <meshBasicMaterial color="#1d1410" />
          </mesh>
          {hair === "twinBraids" && (
            <>
              <mesh material={hairMat} position={[-0.19, -0.08, -0.06]} rotation={[0.1, 0, 0.2]}>
                <capsuleGeometry args={[0.036, 0.22, 3, 6]} />
              </mesh>
              <mesh material={hairMat} position={[0.19, -0.08, -0.06]} rotation={[0.1, 0, -0.2]}>
                <capsuleGeometry args={[0.036, 0.22, 3, 6]} />
              </mesh>
              <mesh position={[-0.18, 0.03, -0.04]}>
                <sphereGeometry args={[0.038, 6, 6]} />
                <meshStandardMaterial color={ribbon} />
              </mesh>
              <mesh position={[0.18, 0.03, -0.04]}>
                <sphereGeometry args={[0.038, 6, 6]} />
                <meshStandardMaterial color={ribbon} />
              </mesh>
            </>
          )}
          {hair === "ponytail" && (
            <mesh material={hairMat} position={[0, -0.02, -0.22]} rotation={[-0.4, 0, 0]}>
              <capsuleGeometry args={[0.044, 0.2, 3, 6]} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

/**
 * Coordinates Song and her supporting group dancers in realistic formations,
 * step-and-arm choreography, and synchronized gentle spins.
 */
export function GroupDanceStage({
  totalDancers,
  elapsed,
  isOpen,
  mode,
  age = "ukg",
  supportingDressColor,
  supportingTrimColor,
  showSupportingWings = false,
  songOutfit,
}: GroupDanceStageProps) {
  const songRef = useRef<THREE.Group>(null);
  const clampedTotal = Math.max(6, Math.min(10, totalDancers));
  const expression: ExpressionType = isOpen ? "smiling" : "neutral";

  useFrame(({ clock }) => {
    if (!songRef.current) return;
    const t = clock.getElapsedTime();
    const formationPhase = Math.floor((elapsed % 24) / 8);
    const [, tz] = getFormationOffset(0, clampedTotal, formationPhase, true);
    const swayX = isOpen ? Math.sin(t * 2.2) * 0.22 : 0;
    const inTwirl = isOpen && (elapsed % 12) > 7.4 && (elapsed % 12) < 9.6;

    songRef.current.position.x = THREE.MathUtils.lerp(songRef.current.position.x, swayX, 0.04);
    songRef.current.position.z = THREE.MathUtils.lerp(songRef.current.position.z, tz, 0.04);
    if (inTwirl) {
      songRef.current.rotation.y = ((elapsed % 12) - 7.4) * Math.PI * 0.92;
    } else {
      songRef.current.rotation.y = THREE.MathUtils.lerp(songRef.current.rotation.y, 0, 0.08);
    }
  });

  return (
    <group>
      {/* Song performing naturally within the group — highlighted by framing & camera, never isolated */}
      <group ref={songRef} position={[0, 0.72, -2.0]}>
        <StylizedCharacter
          id="song"
          age={age}
          outfit={songOutfit}
          pose={isOpen ? "dancing" : "idle"}
          expression={expression}
          animOffset={0}
        />
      </group>

      {/* Supporting group dancers */}
      {Array.from({ length: clampedTotal - 1 }, (_, idx) => (
        <SupportingDancer
          key={`dancer-${idx + 1}`}
          index={idx + 1}
          total={clampedTotal}
          elapsed={elapsed}
          isOpen={isOpen}
          age={age}
          dressColor={supportingDressColor}
          trimColor={supportingTrimColor}
          showWings={showSupportingWings}
          mode={mode}
        />
      ))}
    </group>
  );
}
