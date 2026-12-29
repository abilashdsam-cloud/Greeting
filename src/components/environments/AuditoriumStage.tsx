"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CrowdCharacter, type CrowdHairStyle } from "@/components/characters/CrowdCharacter";
import { DustParticles, SunBeam } from "@/components/cinematic/AtmosphericEffects";
import { getStageBackdropTexture, getWoodTexture } from "@/lib/textures";

interface AuditoriumStageProps {
  curtainOpen: boolean;
  festive?: boolean;
  applauding?: boolean;
  populatedAudience?: boolean;
  /** Keep specific audience seat positions reserved for hero characters (e.g. boy & mom or friend's family). */
  reservedSeats?: string[];
  onCurtainClick?: () => void;
  children?: React.ReactNode;
}

const PARENT_TOPS = ["#7d3c4d", "#3c5a7a", "#5d6e3f", "#8c5c32", "#4b4166", "#2f6b63", "#8a4836"];
const PARENT_BOTTOMS = ["#c79b52", "#3a3e47", "#9a5d3e", "#4b3f36", "#d4b26a"];
const SKIN_TONES = ["#c89066", "#ba8056", "#d29d72", "#ab734b", "#be865c"];
const GIRL_HAIR: CrowdHairStyle[] = ["twinBraids", "ponytail", "bob"];
const BOY_HAIR: CrowdHairStyle[] = ["short", "curly"];

const ROW_ZS = [1.85, 3.15, 4.45, 5.75];
const SEAT_XS = [-4.2, -3.25, -2.3, -1.35, -0.4, 0.55, 1.5, 2.45, 3.4, 4.35];

/**
 * Spacious school cultural program auditorium & stage with overhead lighting truss,
 * multiple spotlights, decorative backdrop, velvet curtains, and a fully populated
 * audience of parents and children.
 */
export function AuditoriumStage({
  curtainOpen,
  festive = false,
  applauding = false,
  populatedAudience = true,
  reservedSeats = [],
  onCurtainClick,
  children,
}: AuditoriumStageProps) {
  const leftCurtainRef = useRef<THREE.Mesh>(null);
  const rightCurtainRef = useRef<THREE.Mesh>(null);
  const wood = useMemo(() => getWoodTexture("warm"), []);
  const backdropTex = useMemo(() => getStageBackdropTexture(festive), [festive]);

  useFrame(() => {
    const targetX = curtainOpen ? 5.65 : 2.35;
    if (leftCurtainRef.current && rightCurtainRef.current) {
      leftCurtainRef.current.position.x = THREE.MathUtils.lerp(
        leftCurtainRef.current.position.x,
        -targetX,
        0.045
      );
      rightCurtainRef.current.position.x = THREE.MathUtils.lerp(
        rightCurtainRef.current.position.x,
        targetX,
        0.045
      );
    }
  });

  const audienceList = useMemo(() => {
    if (!populatedAudience) return [];
    const list: {
      key: string;
      pos: [number, number, number];
      gender: "boy" | "girl" | "man" | "woman";
      isAdult: boolean;
      top: string;
      bottom: string;
      skin: string;
      hair: CrowdHairStyle;
      offset: number;
      detail: "mid" | "far";
    }[] = [];
    let i = 0;
    ROW_ZS.forEach((z, r) => {
      SEAT_XS.forEach((x, c) => {
        const seatKey = `${r}-${c}`;
        if (reservedSeats.includes(seatKey)) return;
        const isAdult = (r + c) % 3 !== 0;
        const gender: "boy" | "girl" | "man" | "woman" = isAdult
          ? (i % 2 === 0 ? "woman" : "man")
          : (i % 2 === 0 ? "girl" : "boy");
        list.push({
          key: seatKey,
          pos: [x, 0.04, z],
          gender,
          isAdult,
          top: isAdult ? PARENT_TOPS[i % PARENT_TOPS.length] : "",
          bottom: isAdult ? PARENT_BOTTOMS[i % PARENT_BOTTOMS.length] : "",
          skin: SKIN_TONES[i % SKIN_TONES.length],
          hair: gender === "girl" ? GIRL_HAIR[i % 3] : BOY_HAIR[i % 2],
          offset: i * 0.43,
          detail: r >= 2 ? "far" : "mid",
        });
        i++;
      });
    });
    return list;
  }, [populatedAudience, reservedSeats]);

  return (
    <group>
      <color attach="background" args={["#120c0c"]} />
      <fog attach="fog" args={["#120c0c", 13, 32]} />

      <ambientLight color="#4b3a34" intensity={curtainOpen ? 0.58 : 0.36} />

      {/* Professional stage lighting rig — balanced spotlights across the entire group */}
      <spotLight
        position={[-3.4, 7.2, 0.8]}
        angle={0.55}
        penumbra={0.8}
        intensity={curtainOpen ? 3.2 : 1.0}
        color={festive ? "#ffe2a6" : "#fff5de"}
      />
      <spotLight
        position={[0, 7.4, 1.1]}
        angle={0.58}
        penumbra={0.8}
        intensity={curtainOpen ? 4.2 : 1.4}
        color={festive ? "#ffe0a0" : "#fff8e8"}
        castShadow
      />
      <spotLight
        position={[3.4, 7.2, 0.8]}
        angle={0.55}
        penumbra={0.8}
        intensity={curtainOpen ? 3.2 : 1.0}
        color={festive ? "#ffd49c" : "#fff1d6"}
      />
      <pointLight
        position={[0, 1.6, -2.2]}
        intensity={curtainOpen ? 2.2 : 0.25}
        color={festive ? "#ffcf7c" : "#fff0d2"}
        distance={13}
      />

      {/* Auditorium floor */}
      <mesh position={[0, 0, 3.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial color="#1f1615" roughness={0.92} />
      </mesh>

      {/* Spacious raised wooden cultural stage */}
      <mesh position={[0, 0.35, -2.8]} receiveShadow castShadow>
        <boxGeometry args={[12.4, 0.7, 5.4]} />
        <meshStandardMaterial map={wood} roughness={0.58} />
      </mesh>

      {/* Decorative cultural backdrop */}
      <mesh position={[0, 3.1, -5.3]}>
        <planeGeometry args={[12.6, 5.6]} />
        <meshStandardMaterial map={backdropTex} roughness={0.86} />
      </mesh>

      {/* Overhead lighting truss */}
      <mesh position={[0, 6.2, -0.4]}>
        <boxGeometry args={[12.2, 0.14, 0.16]} />
        <meshStandardMaterial color="#2a2726" metalness={0.65} roughness={0.4} />
      </mesh>
      {[-4.2, -2.1, 0, 2.1, 4.2].map((x) => (
        <mesh key={`lamp-${x}`} position={[x, 6.02, -0.35]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 0.26, 12]} />
          <meshStandardMaterial
            color="#363230"
            emissive={curtainOpen ? "#ffe0a3" : "#000000"}
            emissiveIntensity={curtainOpen ? 0.85 : 0}
          />
        </mesh>
      ))}

      {/* Fairy lights across stage arch */}
      {Array.from({ length: 15 }, (_, i) => {
        const x = (i - 7) * 0.76;
        const y = 4.65 + Math.sin(i * 0.5) * 0.22;
        return (
          <mesh key={i} position={[x, y, -5.05]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial
              color={festive ? "#ffd87e" : "#fff2c9"}
              emissive={festive ? "#ffbe55" : "#ffe8a3"}
              emissiveIntensity={curtainOpen ? 1.9 : 0.4}
            />
          </mesh>
        );
      })}

      {/* Footlights */}
      {[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((x) => (
        <mesh key={x} position={[x, 0.74, -0.25]}>
          <cylinderGeometry args={[0.08, 0.1, 0.08, 10]} />
          <meshStandardMaterial
            color="#fff0c8"
            emissive="#ffcf78"
            emissiveIntensity={curtainOpen ? 1.6 : 0.35}
          />
        </mesh>
      ))}

      {/* Velvet stage valance */}
      <mesh position={[0, 5.45, -0.1]}>
        <boxGeometry args={[12.4, 0.95, 0.24]} />
        <meshStandardMaterial color="#6e1622" roughness={0.85} />
      </mesh>

      {/* Sliding crimson velvet curtains */}
      <mesh
        ref={leftCurtainRef}
        position={[-2.35, 3.05, -0.12]}
        castShadow
        onClick={(e) => {
          if (onCurtainClick && !curtainOpen) {
            e.stopPropagation();
            onCurtainClick();
          }
        }}
      >
        <boxGeometry args={[4.85, 4.8, 0.16]} />
        <meshStandardMaterial color="#7d1926" roughness={0.82} />
      </mesh>
      <mesh
        ref={rightCurtainRef}
        position={[2.35, 3.05, -0.12]}
        castShadow
        onClick={(e) => {
          if (onCurtainClick && !curtainOpen) {
            e.stopPropagation();
            onCurtainClick();
          }
        }}
      >
        <boxGeometry args={[4.85, 4.8, 0.16]} />
        <meshStandardMaterial color="#7d1926" roughness={0.82} />
      </mesh>

      {/* Rows of auditorium seats */}
      {ROW_ZS.map((z) =>
        SEAT_XS.map((x) => (
          <group key={`chair-${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 0.3, 0]}>
              <boxGeometry args={[0.68, 0.12, 0.54]} />
              <meshStandardMaterial color="#3c1f24" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.62, 0.24]}>
              <boxGeometry args={[0.68, 0.58, 0.1]} />
              <meshStandardMaterial color="#4a262c" roughness={0.9} />
            </mesh>
          </group>
        ))
      )}

      {/* Fully populated audience of parents & children */}
      {audienceList.map((p) => (
        <CrowdCharacter
          key={p.key}
          position={p.pos}
          rotation={[0, Math.PI, 0]}
          gender={p.gender}
          isAdult={p.isAdult}
          heightScale={p.isAdult ? 1.48 : 0.84}
          skinTone={p.skin}
          hairStyle={p.hair}
          outfitColorTop={p.top || undefined}
          outfitColorBottom={p.bottom || undefined}
          activity={applauding ? "applauding" : "sitting"}
          animOffset={p.offset}
          detail={p.detail}
        />
      ))}

      {/* Soft stage volumetric light cones across the wide stage */}
      {curtainOpen && (
        <>
          <SunBeam position={[-2.8, 3.6, -2.0]} rotation={[0.22, 0, 0.12]} color={festive ? "#ffe2a6" : "#fff7e0"} opacity={0.075} scale={[2.2, 6.2, 2.2]} />
          <SunBeam position={[0, 3.6, -2.0]} rotation={[0.22, 0, 0]} color={festive ? "#ffe2a6" : "#fff7e0"} opacity={0.08} scale={[2.5, 6.2, 2.5]} />
          <SunBeam position={[2.8, 3.6, -2.0]} rotation={[0.22, 0, -0.12]} color={festive ? "#ffe2a6" : "#fff7e0"} opacity={0.075} scale={[2.2, 6.2, 2.2]} />
        </>
      )}

      <DustParticles
        count={90}
        spread={[10.5, 4.4, 6]}
        origin={[0, 2.6, -1.8]}
        color="#ffe8b3"
        size={0.07}
      />

      {children}
    </group>
  );
}
