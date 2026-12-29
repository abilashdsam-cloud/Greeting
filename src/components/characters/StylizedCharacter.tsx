"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CHARACTERS } from "@/data/characters";
import { getFaceTexture, getMaroonMicroCheckTexture, getSoftShadowTexture } from "@/lib/textures";
import type {
  AgeStage,
  AnimationPose,
  CharacterId,
  ExpressionType,
  OutfitVariant,
} from "@/types/character";

interface StylizedCharacterProps {
  id: CharacterId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  age?: AgeStage;
  pose?: AnimationPose;
  expression?: ExpressionType;
  outfit?: OutfitVariant;
  hasBag?: boolean;
  holdingSnack?: boolean;
  holdingRedRuler?: boolean;
  holdingNotebook?: boolean;
  notebookColor?: string;
  highlighted?: boolean;
  animOffset?: number;
  onClick?: () => void;
  castShadow?: boolean;
}

const AGE_SCALES: Record<AgeStage, number> = {
  ukg: 0.82,
  std1: 0.89,
  std2: 0.94,
  std3: 1.0,
  adult: 1.52,
};

/**
 * Reusable stylized procedural 3D character prototype.
 * Built with articulated limb pivots, painted CanvasTexture faces with blinking,
 * South Indian school uniform & saree details, and subtle age progression.
 *
 * Replaceable later with custom rigged GLB models placed under `/public/models/characters/`.
 */
export function StylizedCharacter({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  age,
  pose = "idle",
  expression = "neutral",
  outfit = "uniform",
  hasBag = false,
  holdingSnack = false,
  holdingRedRuler = false,
  holdingNotebook = false,
  notebookColor = "#3d6b8e",
  highlighted = false,
  animOffset = 0,
  onClick,
  castShadow = true,
}: StylizedCharacterProps) {
  const cfg = CHARACTERS[id];
  const effectiveAge: AgeStage = age ?? (cfg.isAdult ? "adult" : "ukg");
  const scale = AGE_SCALES[effectiveAge];

  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const wingLeftRef = useRef<THREE.Mesh>(null);
  const wingRightRef = useRef<THREE.Mesh>(null);
  const skirtRef = useRef<THREE.Mesh>(null);
  const checkTex = useMemo(() => getMaroonMicroCheckTexture(), []);

  const [blinking, setBlinking] = useState(false);

  // Natural staggered eye blink timer
  useEffect(() => {
    let active = true;
    const schedule = () => {
      const wait = 2600 + ((animOffset * 731) % 2100) + Math.random() * 1400;
      return window.setTimeout(() => {
        if (!active) return;
        setBlinking(true);
        window.setTimeout(() => {
          if (!active) return;
          setBlinking(false);
        }, 145);
        timerId = schedule();
      }, wait);
    };
    let timerId = schedule();
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [animOffset]);

  const faceTex = useMemo(
    () =>
      getFaceTexture(
        cfg.appearance.skinTone,
        expression,
        blinking,
        cfg.appearance.bindiColor,
        cfg.appearance.mustache
      ),
    [cfg.appearance.skinTone, cfg.appearance.bindiColor, cfg.appearance.mustache, expression, blinking]
  );

  const shadowTex = useMemo(() => getSoftShadowTexture(), []);

  // Resolve outfit colours (keeping Song's special costumes configurable from data/characters.ts)
  const outfitColors = useMemo(() => {
    const a = cfg.appearance;
    if (outfit === "whiteAngelFrock" && cfg.costumes?.whiteAngelFrock) {
      return {
        top: cfg.costumes.whiteAngelFrock.dressColor,
        bottom: cfg.costumes.whiteAngelFrock.dressColor,
        trim: cfg.costumes.whiteAngelFrock.trimColor,
        isDress: true,
        isAngel: true,
        isSaree: false,
      };
    }
    if (outfit === "annualDayCostume" && cfg.costumes?.annualDayCostume) {
      return {
        top: cfg.costumes.annualDayCostume.primaryColor,
        bottom: cfg.costumes.annualDayCostume.secondaryColor,
        trim: cfg.costumes.annualDayCostume.accentColor,
        isDress: true,
        isAngel: false,
        isSaree: false,
      };
    }
    if (outfit === "colouredDress" && cfg.costumes?.colouredDress) {
      return {
        top: cfg.costumes.colouredDress.primaryColor,
        bottom: cfg.costumes.colouredDress.primaryColor,
        trim: cfg.costumes.colouredDress.secondaryColor,
        isDress: true,
        isAngel: false,
        isSaree: false,
      };
    }
    if (outfit === "yogaUniform") {
      return {
        top: "#eef0f2",
        bottom: "#2b4266",
        trim: "#5d7ba4",
        isDress: false,
        isAngel: false,
        isSaree: false,
      };
    }
    if (outfit === "casualHome") {
      return {
        top: id === "boy" ? "#6c8ea8" : "#d9826c",
        bottom: "#4a433d",
        trim: "#f0e5cf",
        isDress: false,
        isAngel: false,
        isSaree: false,
      };
    }
    if (outfit === "parentSaree" || outfit === "teacherSaree" || (cfg.isAdult && cfg.gender === "woman")) {
      return {
        top: a.shirtColor,
        bottom: a.bottomColor,
        trim: a.accentColor ?? "#e6c373",
        isDress: true,
        isAngel: false,
        isSaree: true,
      };
    }
    return {
      top: a.shirtColor,
      bottom: a.bottomColor,
      trim: a.accentColor ?? "#8f2f2f",
      isDress: cfg.gender === "girl",
      isAngel: false,
      isSaree: false,
    };
  }, [cfg, outfit, id]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + animOffset;
    const body = bodyRef.current;
    const head = headRef.current;
    const la = leftArmRef.current;
    const ra = rightArmRef.current;
    const ll = leftLegRef.current;
    const rl = rightLegRef.current;
    if (!body || !head || !la || !ra || !ll || !rl) return;

    // Gentle reset defaults
    let bodyY = 0;
    let bodyRotX = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let laX = 0.08, laZ = 0.14;
    let raX = 0.08, raZ = -0.14;
    let llX = 0, llZ = 0;
    let rlX = 0, rlZ = 0;

    switch (pose) {
      case "idle":
      case "smiling":
        bodyY = Math.sin(t * 1.9) * 0.015;
        headRotZ = Math.sin(t * 0.9) * 0.04;
        laZ = 0.14 + Math.sin(t * 1.6) * 0.03;
        raZ = -0.14 - Math.sin(t * 1.6) * 0.03;
        break;
      case "walking": {
        const w = Math.sin(t * 6.5);
        bodyY = Math.abs(w) * 0.04;
        laX = w * 0.55;
        raX = -w * 0.55;
        llX = -w * 0.55;
        rlX = w * 0.55;
        headRotY = Math.sin(t * 2.2) * 0.06;
        break;
      }
      case "running": {
        const r = Math.sin(t * 11);
        bodyY = Math.abs(r) * 0.08;
        bodyRotX = 0.16;
        laX = r * 0.95;
        raX = -r * 0.95;
        llX = -r * 0.95;
        rlX = r * 0.95;
        break;
      }
      case "sitting":
        bodyY = -0.22 + Math.sin(t * 1.7) * 0.01;
        llX = -1.42;
        rlX = -1.42;
        laX = -0.55;
        raX = -0.55;
        headRotZ = Math.sin(t * 1.0) * 0.04;
        break;
      case "waving":
        bodyY = Math.sin(t * 2.1) * 0.018;
        raZ = -2.35 + Math.sin(t * 6.5) * 0.25;
        raX = -0.25;
        headRotZ = -0.08;
        break;
      case "laughing":
        bodyY = Math.abs(Math.sin(t * 8.2)) * 0.03;
        bodyRotX = -0.08 + Math.sin(t * 8.2) * 0.05;
        headRotX = -0.1 + Math.sin(t * 8.2) * 0.06;
        laZ = 0.4;
        raZ = -0.4;
        break;
      case "crying":
        bodyY = -0.05 + Math.sin(t * 5.2) * 0.015;
        bodyRotX = 0.18;
        headRotX = 0.28 + Math.sin(t * 5.2) * 0.04;
        laX = -1.5;
        laZ = -0.35;
        raX = -1.5;
        raZ = 0.35;
        break;
      case "talking":
        bodyY = Math.sin(t * 2.2) * 0.012;
        headRotX = Math.sin(t * 4.5) * 0.06;
        raX = -0.6 + Math.sin(t * 3.8) * 0.18;
        raZ = -0.3;
        break;
      case "sharingSnacks":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        raX = -1.05 + Math.sin(t * 3.2) * 0.14;
        raZ = -0.25;
        laX = -0.65;
        headRotY = 0.18;
        break;
      case "yogaTree":
        bodyY = 0.02 + Math.sin(t * 1.4) * 0.015;
        laZ = 2.65;
        raZ = -2.65;
        rlX = -0.55;
        rlZ = -0.45;
        bodyRotZ = Math.sin(t * 1.6) * 0.03;
        break;
      case "yogaLotus":
        bodyY = -0.34;
        llX = -1.35;
        llZ = 0.65;
        rlX = -1.35;
        rlZ = -0.65;
        laX = -0.4;
        laZ = 0.55;
        raX = -0.4;
        raZ = -0.55;
        break;
      case "yogaArmsUp":
        bodyY = Math.sin(t * 2.0) * 0.02;
        laZ = 2.85 + Math.sin(t * 2.0) * 0.08;
        raZ = -2.85 - Math.sin(t * 2.0) * 0.08;
        break;
      case "dancing": {
        // Coordinated graceful group-dance motion: alternating wrist/arm arcs, step dip,
        // gentle spin sway, and flowing frock flare.
        const beat = Math.sin(t * 3.8);
        const half = Math.sin(t * 1.9);
        bodyY = Math.abs(beat) * 0.065;
        bodyRotY = half * 0.55;
        bodyRotZ = Math.sin(t * 1.9) * 0.08;
        laZ = 1.45 + Math.sin(t * 3.8) * 0.65;
        laX = -0.35 + Math.cos(t * 3.8) * 0.25;
        raZ = -1.45 + Math.sin(t * 3.8 + Math.PI * 0.8) * 0.65;
        raX = -0.35 + Math.cos(t * 3.8 + Math.PI * 0.8) * 0.25;
        llX = Math.max(0, beat) * 0.24;
        rlX = Math.max(0, -beat) * 0.24;
        headRotZ = Math.sin(t * 1.9) * 0.14;
        headRotX = -0.05 + Math.abs(beat) * 0.05;
        break;
      }
      case "lookingAround":
        bodyY = Math.sin(t * 1.8) * 0.015;
        headRotY = Math.sin(t * 1.15) * 0.55;
        headRotX = -0.05;
        raX = -0.35;
        break;
      case "surprised":
        bodyY = 0.04;
        bodyRotX = -0.06;
        headRotX = -0.08;
        laZ = 0.48;
        raZ = -0.48;
        laX = -0.35;
        raX = -0.35;
        break;
      case "whisperRight":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        bodyRotY = 0.35;
        headRotY = 0.42;
        headRotZ = 0.14;
        raX = -1.35;
        raZ = -0.22;
        laX = -0.58;
        break;
      case "whisperLeft":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        bodyRotY = -0.35;
        headRotY = -0.42;
        headRotZ = -0.14;
        laX = -1.35;
        laZ = 0.22;
        raX = -0.58;
        break;
      case "writing":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        headRotX = 0.28;
        headRotY = Math.sin(t * 1.4) * 0.08;
        laX = -0.82;
        raX = -0.95 + Math.sin(t * 6.5) * 0.08;
        raZ = -0.14 + Math.cos(t * 5.2) * 0.08;
        break;
      case "passingNotebook":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        bodyRotY = -0.24;
        raX = -1.25 + Math.sin(t * 2.2) * 0.1;
        raZ = -0.35;
        laX = -1.1;
        laZ = 0.2;
        headRotY = -0.3;
        break;
      case "pointing":
        bodyY = Math.sin(t * 1.8) * 0.015;
        raX = -1.45;
        raZ = -0.25 + Math.sin(t * 2.5) * 0.05;
        headRotY = -0.2;
        break;
      case "armsCrossed":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        laX = -0.9;
        raX = -0.9;
        laZ = -0.52;
        raZ = 0.52;
        break;
      case "lookAwayRight":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        bodyRotY = 0.35;
        headRotY = 0.65;
        laX = -0.88;
        raX = -0.88;
        laZ = -0.46;
        raZ = 0.46;
        break;
      case "lookAwayLeft":
        bodyY = -0.22;
        llX = -1.42;
        rlX = -1.42;
        bodyRotY = -0.35;
        headRotY = -0.65;
        laX = -0.88;
        raX = -0.88;
        laZ = -0.46;
        raZ = 0.46;
        break;
      case "packingBag":
        bodyY = -0.14 + Math.sin(t * 4.2) * 0.03;
        bodyRotX = 0.16;
        laX = -1.0 + Math.sin(t * 5.0) * 0.22;
        raX = -1.0 - Math.sin(t * 5.0) * 0.22;
        headRotX = 0.24;
        break;
      case "teacherWarning":
        bodyY = Math.sin(t * 2.0) * 0.012;
        raX = -1.15 + Math.sin(t * 5.5) * 0.25;
        raZ = -0.15;
        headRotX = Math.sin(t * 4.0) * 0.06;
        break;
      case "monitoring":
        bodyY = Math.sin(t * 1.8) * 0.015;
        headRotY = Math.sin(t * 0.95) * 0.55;
        laX = -0.78;
        laZ = -0.15;
        raX = -0.85 + Math.sin(t * 3.8) * 0.08;
        raZ = -0.12;
        break;
    }

    body.position.y = bodyY;
    body.rotation.set(bodyRotX, bodyRotY, bodyRotZ);
    head.rotation.set(headRotX, headRotY, headRotZ);
    la.rotation.set(laX, 0, laZ);
    ra.rotation.set(raX, 0, raZ);
    ll.rotation.set(llX, 0, llZ);
    rl.rotation.set(rlX, 0, rlZ);

    if (wingLeftRef.current && wingRightRef.current) {
      const flap = Math.sin(t * 2.4) * 0.16;
      wingLeftRef.current.rotation.y = 0.25 + flap;
      wingRightRef.current.rotation.y = -0.25 - flap;
    }
    if (skirtRef.current && pose === "dancing") {
      // Natural flowing fabric flare synchronized with spin & step
      const flare = 1 + Math.abs(Math.sin(t * 3.8)) * 0.14;
      skirtRef.current.scale.set(flare, 1, flare);
      skirtRef.current.rotation.z = Math.sin(t * 1.9) * 0.09;
    }
  });

  const isSeated = pose === "sitting" || pose === "sharingSnacks";
  const showWings = outfitColors.isAngel && cfg.costumes?.whiteAngelFrock?.showWings;
  const showHalo = outfitColors.isAngel && cfg.costumes?.whiteAngelFrock?.showHalo;

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Soft contact shadow on floor */}
      {!isSeated && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72 * scale, 0.72 * scale]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.65} />
        </mesh>
      )}

      {/* Optional golden interaction ring */}
      {highlighted && (
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42 * scale, 0.52 * scale, 32]} />
          <meshBasicMaterial color="#f6c978" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      <group scale={scale}>
        <group ref={bodyRef}>
          {/* Legs (pivot at hip height ~0.46) */}
          <group ref={leftLegRef} position={[-0.1, 0.44, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow={castShadow}>
              <capsuleGeometry args={[0.068, 0.24, 6, 12]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
            </mesh>
            {/* White socks */}
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.062, 0.058, 0.12, 10]} />
              <meshStandardMaterial color={cfg.isAdult ? cfg.appearance.skinTone : "#f4f2ec"} roughness={0.7} />
            </mesh>
            {/* Shoes */}
            <mesh position={[0, -0.4, 0.04]} castShadow={castShadow}>
              <boxGeometry args={[0.12, 0.08, 0.2]} />
              <meshStandardMaterial color={cfg.appearance.shoeColor} roughness={0.55} />
            </mesh>
          </group>

          <group ref={rightLegRef} position={[0.1, 0.44, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow={castShadow}>
              <capsuleGeometry args={[0.068, 0.24, 6, 12]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.062, 0.058, 0.12, 10]} />
              <meshStandardMaterial color={cfg.isAdult ? cfg.appearance.skinTone : "#f4f2ec"} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.4, 0.04]} castShadow={castShadow}>
              <boxGeometry args={[0.12, 0.08, 0.2]} />
              <meshStandardMaterial color={cfg.appearance.shoeColor} roughness={0.55} />
            </mesh>
          </group>

          {/* Lower garment: Shorts / Trousers / Pleated Skirt / Angel Frock / Saree */}
          {outfitColors.isSaree ? (
            <group position={[0, 0.4, 0]}>
              <mesh castShadow={castShadow}>
                <cylinderGeometry args={[0.18, 0.28, 0.68, 16]} />
                <meshStandardMaterial color={outfitColors.bottom} roughness={0.52} />
              </mesh>
              {/* Zari border */}
              <mesh position={[0, -0.3, 0]}>
                <cylinderGeometry args={[0.275, 0.285, 0.08, 16]} />
                <meshStandardMaterial color={outfitColors.trim} metalness={0.35} roughness={0.4} />
              </mesh>
            </group>
          ) : outfitColors.isDress ? (
            <group position={[0, outfitColors.isAngel ? 0.5 : 0.48, 0]}>
              <mesh ref={skirtRef} castShadow={castShadow}>
                <coneGeometry args={[outfitColors.isAngel ? 0.36 : 0.26, outfitColors.isAngel ? 0.54 : 0.34, 18]} />
                <meshStandardMaterial
                  color={outfitColors.bottom}
                  roughness={outfitColors.isAngel ? 0.45 : 0.65}
                  emissive={outfitColors.isAngel ? "#fff4dc" : "#000000"}
                  emissiveIntensity={outfitColors.isAngel ? 0.12 : 0}
                />
              </mesh>
              {/* Decorative waist ribbon / hem trim */}
              <mesh position={[0, outfitColors.isAngel ? -0.24 : -0.14, 0]}>
                <cylinderGeometry
                  args={[
                    outfitColors.isAngel ? 0.34 : 0.245,
                    outfitColors.isAngel ? 0.36 : 0.26,
                    0.045,
                    18,
                  ]}
                />
                <meshStandardMaterial
                  color={outfitColors.trim}
                  metalness={outfitColors.isAngel ? 0.35 : 0.1}
                  roughness={0.4}
                />
              </mesh>
            </group>
          ) : (
            <mesh position={[0, 0.46, 0]} castShadow={castShadow}>
              <boxGeometry args={[0.32, cfg.isAdult ? 0.36 : 0.2, 0.22]} />
              <meshStandardMaterial color={outfitColors.bottom} roughness={0.72} />
            </mesh>
          )}

          {/* Torso / Shirt / Blouse — authentic maroon micro-check texture on student uniforms */}
          <mesh position={[0, 0.72, 0]} castShadow={castShadow}>
            <capsuleGeometry args={[0.16, 0.22, 8, 16]} />
            <meshStandardMaterial
              map={outfit === "uniform" && !cfg.isAdult ? checkTex : undefined}
              color={outfit === "uniform" && !cfg.isAdult ? "#ffffff" : outfitColors.top}
              roughness={0.62}
            />
          </mesh>

          {/* School belt & tie */}
          {outfit === "uniform" && !cfg.isAdult && (
            <>
              <mesh position={[0, 0.56, 0]}>
                <cylinderGeometry args={[0.168, 0.168, 0.04, 16]} />
                <meshStandardMaterial color="#2b211b" roughness={0.6} />
              </mesh>
              {cfg.gender === "boy" && (
                <mesh position={[0, 0.74, 0.165]}>
                  <boxGeometry args={[0.048, 0.2, 0.015]} />
                  <meshStandardMaterial color={outfitColors.trim} roughness={0.55} />
                </mesh>
              )}
              {cfg.gender === "girl" && (
                <mesh position={[0, 0.58, 0.16]}>
                  <boxGeometry args={[0.07, 0.04, 0.02]} />
                  <meshStandardMaterial color={cfg.appearance.ribbonColor ?? "#c8475a"} roughness={0.5} />
                </mesh>
              )}
            </>
          )}

          {/* Saree pallu diagonal drape */}
          {outfitColors.isSaree && (
            <mesh position={[-0.02, 0.72, 0.13]} rotation={[0.12, 0, -0.58]}>
              <boxGeometry args={[0.16, 0.42, 0.06]} />
              <meshStandardMaterial color={outfitColors.bottom} roughness={0.48} />
            </mesh>
          )}

          {/* Angel frock optional wings */}
          {showWings && (
            <group position={[0, 0.79, -0.18]}>
              <mesh ref={wingLeftRef} position={[-0.14, 0.06, -0.02]} rotation={[0, 0.25, 0.28]}>
                <boxGeometry args={[0.42, 0.28, 0.025]} />
                <meshStandardMaterial
                  color="#fffdf8"
                  emissive="#ffeec2"
                  emissiveIntensity={0.3}
                  transparent
                  opacity={0.92}
                  roughness={0.3}
                />
              </mesh>
              <mesh ref={wingRightRef} position={[0.14, 0.06, -0.02]} rotation={[0, -0.25, -0.28]}>
                <boxGeometry args={[0.42, 0.28, 0.025]} />
                <meshStandardMaterial
                  color="#fffdf8"
                  emissive="#ffeec2"
                  emissiveIntensity={0.3}
                  transparent
                  opacity={0.92}
                  roughness={0.3}
                />
              </mesh>
            </group>
          )}

          {/* Optional school bag */}
          {hasBag && (
            <group position={[0, 0.74, -0.2]}>
              <mesh castShadow={castShadow}>
                <boxGeometry args={[0.28, 0.34, 0.16]} />
                <meshStandardMaterial
                  color={id === "song" ? "#9c4755" : "#385273"}
                  roughness={0.78}
                />
              </mesh>
              <mesh position={[0, -0.06, -0.085]}>
                <boxGeometry args={[0.22, 0.14, 0.04]} />
                <meshStandardMaterial color="#e5c17d" roughness={0.7} />
              </mesh>
            </group>
          )}

          {/* Arms */}
          <group ref={leftArmRef} position={[-0.22, 0.84, 0]}>
            <mesh position={[0, -0.15, 0]} castShadow={castShadow}>
              <capsuleGeometry args={[0.052, 0.22, 6, 10]} />
              <meshStandardMaterial
                map={outfit === "uniform" && !cfg.isAdult ? checkTex : undefined}
                color={outfit === "uniform" && !cfg.isAdult ? "#ffffff" : outfitColors.top}
                roughness={0.62}
              />
            </mesh>
            <mesh position={[0, -0.29, 0]}>
              <sphereGeometry args={[0.056, 10, 10]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.22, 0.84, 0]}>
            <mesh position={[0, -0.15, 0]} castShadow={castShadow}>
              <capsuleGeometry args={[0.052, 0.22, 6, 10]} />
              <meshStandardMaterial
                map={outfit === "uniform" && !cfg.isAdult ? checkTex : undefined}
                color={outfit === "uniform" && !cfg.isAdult ? "#ffffff" : outfitColors.top}
                roughness={0.62}
              />
            </mesh>
            <mesh position={[0, -0.29, 0]}>
              <sphereGeometry args={[0.056, 10, 10]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
            </mesh>
            {holdingSnack && (
              <mesh position={[0, -0.32, 0.09]}>
                <cylinderGeometry args={[0.055, 0.05, 0.04, 12]} />
                <meshStandardMaterial color="#f5e7c1" roughness={0.6} />
              </mesh>
            )}
            {/* Playful red wooden classroom ruler for teacher (Scene 13) */}
            {holdingRedRuler && (
              <mesh position={[0.02, -0.3, 0.16]} rotation={[0.45, 0, -0.18]} castShadow>
                <boxGeometry args={[0.045, 0.016, 0.58]} />
                <meshStandardMaterial color="#c92e32" roughness={0.5} />
              </mesh>
            )}
            {/* Held notebook prop (Scenes 15 & 17) */}
            {holdingNotebook && (
              <mesh position={[-0.04, -0.28, 0.14]} rotation={[0.3, 0.1, 0]}>
                <boxGeometry args={[0.2, 0.028, 0.25]} />
                <meshStandardMaterial color={notebookColor} roughness={0.75} />
              </mesh>
            )}
          </group>

          {/* Neck */}
          <mesh position={[0, 0.96, 0]}>
            <cylinderGeometry args={[0.068, 0.078, 0.1, 10]} />
            <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
          </mesh>

          {/* Head */}
          <group ref={headRef} position={[0, 1.18, 0]}>
            {/* Back/base head sphere */}
            <mesh castShadow={castShadow}>
              <sphereGeometry args={[0.23, 24, 24]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.64} />
            </mesh>

            {/* Painted expressive face plane curved subtly forward */}
            <mesh position={[0, -0.005, 0.02]}>
              <sphereGeometry args={[0.22, 24, 24, -0.68, 1.36, 0.85, 1.5]} />
              <meshStandardMaterial map={faceTex} roughness={0.62} />
            </mesh>

            {/* Subtle ears */}
            <mesh position={[-0.225, -0.02, 0]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
            </mesh>
            <mesh position={[0.225, -0.02, 0]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={cfg.appearance.skinTone} roughness={0.68} />
            </mesh>

            {/* Hair cap */}
            <mesh position={[0, 0.04, -0.03]} castShadow={castShadow}>
              <sphereGeometry args={[0.238, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
              <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.85} />
            </mesh>

            {/* Hair styles */}
            {cfg.appearance.hairStyle === "twinBraids" && (
              <>
                <group position={[-0.21, -0.08, -0.07]} rotation={[0.1, 0, 0.2]}>
                  <mesh>
                    <capsuleGeometry args={[0.042, 0.26, 6, 8]} />
                    <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 0.13, 0]}>
                    <sphereGeometry args={[0.046, 10, 10]} />
                    <meshStandardMaterial
                      color={outfitColors.isAngel ? "#f2d88d" : cfg.appearance.ribbonColor ?? "#d95b6c"}
                      roughness={0.5}
                    />
                  </mesh>
                </group>
                <group position={[0.21, -0.08, -0.07]} rotation={[0.1, 0, -0.2]}>
                  <mesh>
                    <capsuleGeometry args={[0.042, 0.26, 6, 8]} />
                    <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 0.13, 0]}>
                    <sphereGeometry args={[0.046, 10, 10]} />
                    <meshStandardMaterial
                      color={outfitColors.isAngel ? "#f2d88d" : cfg.appearance.ribbonColor ?? "#d95b6c"}
                      roughness={0.5}
                    />
                  </mesh>
                </group>
              </>
            )}

            {cfg.appearance.hairStyle === "ponytail" && (
              <group position={[0, 0.02, -0.24]} rotation={[-0.4, 0, 0]}>
                <mesh>
                  <capsuleGeometry args={[0.055, 0.2, 6, 10]} />
                  <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.12, 0.02]}>
                  <torusGeometry args={[0.045, 0.016, 8, 16]} />
                  <meshStandardMaterial color={cfg.appearance.ribbonColor ?? "#3f7a9e"} />
                </mesh>
              </group>
            )}

            {cfg.appearance.hairStyle === "bobCut" && (
              <mesh position={[0, -0.04, -0.1]}>
                <cylinderGeometry args={[0.235, 0.25, 0.22, 16, 1, false, Math.PI * 0.45, Math.PI * 1.1]} />
                <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.86} />
              </mesh>
            )}

            {cfg.appearance.hairStyle === "adultSareeBun" && (
              <group position={[0, -0.02, -0.23]}>
                <mesh>
                  <sphereGeometry args={[0.105, 14, 14]} />
                  <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.86} />
                </mesh>
                {/* Delicate white jasmine gajra around bun */}
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0.04]}>
                  <torusGeometry args={[0.105, 0.02, 8, 16]} />
                  <meshStandardMaterial color="#fbf6e6" roughness={0.7} />
                </mesh>
              </group>
            )}

            {/* Side-part tuft for boys */}
            {(cfg.appearance.hairStyle === "shortParted" || cfg.appearance.hairStyle === "neatParted") && (
              <mesh position={[0.05, 0.19, 0.11]} rotation={[0.3, 0, -0.25]}>
                <boxGeometry args={[0.18, 0.06, 0.12]} />
                <meshStandardMaterial color={cfg.appearance.hairColor} roughness={0.84} />
              </mesh>
            )}

            {/* Optional glasses (e.g. Teacher) */}
            {cfg.appearance.glasses && (
              <group position={[0, 0.01, 0.22]}>
                <mesh position={[-0.075, 0, 0]}>
                  <torusGeometry args={[0.052, 0.008, 8, 18]} />
                  <meshStandardMaterial color="#3c2f24" metalness={0.5} roughness={0.3} />
                </mesh>
                <mesh position={[0.075, 0, 0]}>
                  <torusGeometry args={[0.052, 0.008, 8, 18]} />
                  <meshStandardMaterial color="#3c2f24" metalness={0.5} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.045, 0.009, 0.009]} />
                  <meshStandardMaterial color="#3c2f24" metalness={0.5} roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* Optional glowing angel halo */}
            {showHalo && (
              <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.15, 0.016, 12, 32]} />
                <meshStandardMaterial
                  color="#ffe49b"
                  emissive="#ffd268"
                  emissiveIntensity={1.6}
                  roughness={0.2}
                />
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
