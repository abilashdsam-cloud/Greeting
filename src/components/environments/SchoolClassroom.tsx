"use client";

import { useMemo } from "react";
import { CrowdCharacter, type CrowdActivity, type CrowdHairStyle } from "@/components/characters/CrowdCharacter";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { DustParticles, RainStreaks, SunBeam } from "@/components/cinematic/AtmosphericEffects";
import { CROWD_CONFIG } from "@/data/crowd";
import {
  getChalkboardTexture,
  getPlasterWallTexture,
  getTerrazzoFloorTexture,
  getWoodTexture,
} from "@/lib/textures";
import type { AgeStage } from "@/types/character";
import { CeilingFan, DeskNotebookAndPencil, FloorSchoolBag, SteelTiffinBox, WoodenBench } from "./SchoolProps";

interface SchoolClassroomProps {
  boardTitle?: string;
  boardSubtitle?: string;
  boardDate?: string;
  mood?: "warm" | "bright" | "melancholy" | "monsoon" | "golden";
  rainOutside?: boolean;
  showBenches?: boolean;
  extraRows?: boolean;
  highlightFrontBench?: boolean;
  onFrontBenchClick?: () => void;
  /** Populate classroom with configurable background students (default: 30 total incl. 4 main chars). */
  populated?: boolean;
  studentCount?: number;
  ageStage?: AgeStage;
  showTeacher?: boolean;
  /** Reserve the center-front bench for the 4 main characters (skip crowd seating there). */
  reserveCenterBench?: boolean;
  /** Reserve right side bench seat (e.g. Scene 09 where Song sits). */
  reserveRightFrontBench?: boolean;
  /** Reduce background students for empty/quiet time-lapse scenes (Scene 08). */
  sparseCrowd?: boolean;
  children?: React.ReactNode;
}

const MOOD_PRESETS = {
  warm: {
    sky: "#f4d7a6",
    sunColor: "#ffe2aa",
    sunIntensity: 2.3,
    ambientColor: "#f7e2bf",
    ambientIntensity: 0.72,
    beamOpacity: 0.085,
    fog: "#dfd0b4",
  },
  bright: {
    sky: "#cde3f5",
    sunColor: "#fff0cb",
    sunIntensity: 2.6,
    ambientColor: "#eef2f0",
    ambientIntensity: 0.8,
    beamOpacity: 0.07,
    fog: "#d8dfd6",
  },
  melancholy: {
    sky: "#98a9ba",
    sunColor: "#cfd8e3",
    sunIntensity: 1.05,
    ambientColor: "#9fb0c2",
    ambientIntensity: 0.56,
    beamOpacity: 0.03,
    fog: "#8b98a8",
  },
  monsoon: {
    sky: "#6d7d8f",
    sunColor: "#b4c3d4",
    sunIntensity: 0.75,
    ambientColor: "#7e8e9e",
    ambientIntensity: 0.5,
    beamOpacity: 0.015,
    fog: "#667483",
  },
  golden: {
    sky: "#f6c988",
    sunColor: "#ffd48a",
    sunIntensity: 2.85,
    ambientColor: "#f8dfb2",
    ambientIntensity: 0.78,
    beamOpacity: 0.11,
    fog: "#e5c899",
  },
};

const SKIN_TONES = ["#c89066", "#ba8056", "#d49f74", "#ab734b", "#c0885e", "#b3794f"];
const GIRL_HAIR: CrowdHairStyle[] = ["twinBraids", "ponytail", "bob"];
const BOY_HAIR: CrowdHairStyle[] = ["short", "curly"];
const RIBBON_COLORS = ["#d95b6c", "#427ea3", "#d49a3a", "#52855c", "#a35584"];
const BAG_COLORS = ["#364f70", "#7d3e48", "#3b6656", "#8c6132", "#4b436e"];
const NOTE_COLORS = ["#3e6c8f", "#9e4646", "#3d7556", "#9a7438", "#5d4c82"];
const ACTIVITIES: CrowdActivity[] = ["writing", "reading", "talking", "sitting"];

const BENCH_COLS = [-3.1, 0, 3.1];
const BENCH_ROWS = [0.2, 1.85, 3.5, 5.1];

/**
 * Reusable modern South Indian primary school classroom environment.
 * Supports full population (~25–35 configurable students), maroon micro-check
 * uniforms with khaki bottoms, teacher near the blackboard, notebooks, pencils,
 * school bags, and snack boxes.
 */
export function SchoolClassroom({
  boardTitle = "Welcome to UKG",
  boardSubtitle = "June 2008",
  boardDate = "09-06-2008",
  mood = "warm",
  rainOutside = false,
  showBenches = true,
  highlightFrontBench = false,
  onFrontBenchClick,
  populated = true,
  studentCount = CROWD_CONFIG.classroomStudentCount,
  ageStage = "ukg",
  showTeacher = true,
  reserveCenterBench = true,
  reserveRightFrontBench = false,
  sparseCrowd = false,
  children,
}: SchoolClassroomProps) {
  const m = MOOD_PRESETS[mood];
  const wallTex = useMemo(() => getPlasterWallTexture("#efe2ca", "#d6c3a4"), []);
  const floorTex = useMemo(() => getTerrazzoFloorTexture("#d0c3ac"), []);
  const boardTex = useMemo(
    () => getChalkboardTexture(boardTitle, boardSubtitle, boardDate),
    [boardTitle, boardSubtitle, boardDate]
  );
  const woodDark = useMemo(() => getWoodTexture("dark"), []);
  const doorTex = useMemo(() => getWoodTexture("door"), []);

  const baseHeight =
    ageStage === "std3" ? 0.96 : ageStage === "std2" ? 0.91 : ageStage === "std1" ? 0.87 : 0.81;

  // Deterministic, naturally varied crowd seating across all 12 benches
  const crowdSeats = useMemo(() => {
    if (!populated) return [];
    const seats: {
      key: string;
      pos: [number, number, number];
      gender: "boy" | "girl";
      heightScale: number;
      skinTone: string;
      hairStyle: CrowdHairStyle;
      ribbonColor: string;
      activity: CrowdActivity;
      animOffset: number;
      detail: "mid" | "far";
      bagColor: string;
      noteColor: string;
    }[] = [];

    const maxSeats = sparseCrowd ? 6 : Math.max(0, studentCount - 4);
    let idx = 0;

    for (let r = 0; r < BENCH_ROWS.length; r++) {
      const z = BENCH_ROWS[r];
      for (let c = 0; c < BENCH_COLS.length; c++) {
        const bx = BENCH_COLS[c];
        // Skip the center-front bench where the four main friends sit
        if (reserveCenterBench && r === 0 && c === 1) continue;
        // Optionally skip the right-front bench (e.g. Scene 09 where Song sits)
        if (reserveRightFrontBench && r === 0 && c === 2) continue;

        const offsets = c === 1 ? [-0.92, -0.31, 0.31, 0.92] : [-0.72, 0.0, 0.72];
        for (let s = 0; s < offsets.length; s++) {
          if (seats.length >= maxSeats) break;
          if (sparseCrowd && (r + c + s) % 3 !== 0) continue;

          const gender: "boy" | "girl" = (idx + r + c) % 2 === 0 ? "girl" : "boy";
          const hairList = gender === "girl" ? GIRL_HAIR : BOY_HAIR;
          seats.push({
            key: `seat-${r}-${c}-${s}`,
            pos: [bx + offsets[s], 0.08, z + 0.14],
            gender,
            heightScale: baseHeight + ((idx * 17) % 9 - 4) * 0.015,
            skinTone: SKIN_TONES[idx % SKIN_TONES.length],
            hairStyle: hairList[idx % hairList.length],
            ribbonColor: RIBBON_COLORS[idx % RIBBON_COLORS.length],
            activity: ACTIVITIES[(idx * 3 + r) % ACTIVITIES.length],
            animOffset: idx * 0.67 + (r * 0.9),
            detail: r >= 2 ? "far" : "mid",
            bagColor: BAG_COLORS[idx % BAG_COLORS.length],
            noteColor: NOTE_COLORS[idx % NOTE_COLORS.length],
          });
          idx++;
        }
      }
    }
    return seats;
  }, [populated, sparseCrowd, studentCount, reserveCenterBench, reserveRightFrontBench, baseHeight]);

  return (
    <group>
      <color attach="background" args={[m.sky]} />
      <fog attach="fog" args={[m.fog, 16, 40]} />

      <hemisphereLight args={[m.sky, "#6b543b", m.ambientIntensity]} />
      <ambientLight color={m.ambientColor} intensity={0.36} />
      <directionalLight
        position={[-7.5, 7, 2.5]}
        color={m.sunColor}
        intensity={m.sunIntensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />

      {/* Spacious terrazzo classroom floor */}
      <mesh position={[0, 0, 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 13.5]} />
        <meshStandardMaterial map={floorTex} roughness={0.78} />
      </mesh>

      {/* Ceiling & dual classic spinning fans */}
      <mesh position={[0, 4.3, 1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 13.5]} />
        <meshStandardMaterial color="#f2e9d8" roughness={0.95} />
      </mesh>
      <CeilingFan position={[-2.2, 3.92, 1.0]} speed={mood === "monsoon" ? 0.45 : 1.4} />
      <CeilingFan position={[2.2, 3.92, 2.8]} speed={mood === "monsoon" ? 0.45 : 1.25} />

      {/* Front wall (chalkboard wall) */}
      <mesh position={[0, 2.15, -4.4]} receiveShadow>
        <boxGeometry args={[14, 4.3, 0.24]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      {/* Modern warm sage-teal lower accent dado band */}
      <mesh position={[0, 0.6, -4.27]}>
        <boxGeometry args={[14, 1.2, 0.04]} />
        <meshStandardMaterial color="#4c6e62" roughness={0.85} />
      </mesh>

      {/* Teak-framed chalkboard */}
      <group position={[0, 2.2, -4.24]}>
        <mesh>
          <boxGeometry args={[5.2, 2.3, 0.08]} />
          <meshStandardMaterial map={woodDark} roughness={0.68} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[4.9, 2.02]} />
          <meshStandardMaterial map={boardTex} roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.08, 0.14]}>
          <boxGeometry args={[5.0, 0.07, 0.16]} />
          <meshStandardMaterial map={woodDark} roughness={0.72} />
        </mesh>
      </group>

      {/* Right wall with modern glass-paned classroom doorway */}
      <mesh position={[6.8, 2.15, 1.0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[13.5, 4.3, 0.24]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>
      <mesh position={[6.67, 0.6, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[13.5, 1.2, 0.04]} />
        <meshStandardMaterial color="#4c6e62" roughness={0.85} />
      </mesh>
      <group position={[6.65, 1.38, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.6, 2.75, 0.14]} />
          <meshStandardMaterial map={woodDark} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[1.38, 2.58, 0.08]} />
          <meshStandardMaterial map={doorTex} roughness={0.68} />
        </mesh>
      </group>

      {/* Left wall with wide modern timber-framed sunlit windows */}
      <group position={[-6.8, 0, 1.0]}>
        <mesh position={[0, 0.65, 0]} receiveShadow>
          <boxGeometry args={[0.24, 1.3, 13.5]} />
          <meshStandardMaterial color="#4c6e62" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.7, 0]}>
          <boxGeometry args={[0.24, 1.2, 13.5]} />
          <meshStandardMaterial map={wallTex} roughness={0.9} />
        </mesh>
        {[-5.2, -1.8, 1.6, 5.0].map((z) => (
          <mesh key={z} position={[0, 2.2, z]} castShadow>
            <boxGeometry args={[0.26, 2.1, 0.72]} />
            <meshStandardMaterial map={wallTex} roughness={0.9} />
          </mesh>
        ))}
        {[-3.5, -0.1, 3.3].map((z) => (
          <group key={z} position={[0.02, 2.2, z]}>
            <mesh position={[0, 0.94, 0]}>
              <boxGeometry args={[0.16, 0.08, 2.65]} />
              <meshStandardMaterial map={woodDark} />
            </mesh>
            <mesh position={[0, -0.94, 0]}>
              <boxGeometry args={[0.18, 0.1, 2.65]} />
              <meshStandardMaterial map={woodDark} />
            </mesh>
            {[-0.75, 0, 0.75].map((bz) => (
              <mesh key={bz} position={[0, 0, bz]}>
                <boxGeometry args={[0.05, 1.88, 0.05]} />
                <meshStandardMaterial color="#3b281c" />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Exterior courtyard greenery visible through windows */}
      <mesh position={[-9.0, 2.0, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 9.5]} />
        <meshBasicMaterial color={m.sky} />
      </mesh>
      <mesh position={[-8.2, 0.5, -1.0]}>
        <sphereGeometry args={[1.8, 12, 10]} />
        <meshStandardMaterial color={rainOutside ? "#3a5442" : "#568548"} roughness={0.9} />
      </mesh>
      <mesh position={[-8.4, 1.2, 3.6]}>
        <sphereGeometry args={[2.0, 12, 10]} />
        <meshStandardMaterial color={rainOutside ? "#314838" : "#4b763d"} roughness={0.9} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 2.15, 7.6]}>
        <boxGeometry args={[14, 4.3, 0.22]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} />
      </mesh>

      {/* Teacher's wooden desk near the blackboard */}
      <group position={[3.3, 0, -2.7]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.08, 0.85]} />
          <meshStandardMaterial map={woodDark} roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.39, 0.38]}>
          <boxGeometry args={[1.45, 0.74, 0.05]} />
          <meshStandardMaterial map={woodDark} roughness={0.74} />
        </mesh>
        {[-0.7, 0.7].map((x) => (
          <mesh key={x} position={[x, 0.39, 0]}>
            <boxGeometry args={[0.08, 0.78, 0.78]} />
            <meshStandardMaterial map={woodDark} roughness={0.74} />
          </mesh>
        ))}
        <DeskNotebookAndPencil position={[-0.25, 0.83, 0]} coverColor="#7c3330" />
      </group>

      {/* Teacher standing near the blackboard (offset to frame the wide shot cleanly) */}
      {showTeacher && (
        <StylizedCharacter
          id="teacher"
          position={[-3.3, 0, -2.5]}
          rotation={[0, 0.42, 0]}
          age="adult"
          outfit="teacherSaree"
          pose="talking"
          expression="smiling"
          animOffset={0.6}
        />
      )}

      {/* 3 columns x 4 rows of wooden classroom benches + props */}
      {showBenches &&
        BENCH_ROWS.map((z, r) =>
          BENCH_COLS.map((x, c) => {
            const isCenterFront = r === 0 && c === 1;
            const benchWidth = c === 1 ? 2.65 : 2.3;
            return (
              <group key={`bench-${r}-${c}`}>
                <WoodenBench
                  position={[x, 0, z]}
                  width={benchWidth}
                  highlighted={isCenterFront && highlightFrontBench}
                  onClick={isCenterFront ? onFrontBenchClick : undefined}
                />
                {/* Notebooks, pencils, snack boxes & school bags on/beside populated benches */}
                {!sparseCrowd && (
                  <>
                    <DeskNotebookAndPencil
                      position={[x - 0.55, 0.8, z - 0.32]}
                      coverColor={NOTE_COLORS[(r * 3 + c) % NOTE_COLORS.length]}
                    />
                    <DeskNotebookAndPencil
                      position={[x + 0.45, 0.8, z - 0.32]}
                      coverColor={NOTE_COLORS[(r * 3 + c + 2) % NOTE_COLORS.length]}
                    />
                    {!isCenterFront && (r + c) % 2 === 0 && (
                      <SteelTiffinBox position={[x, 0.79, z - 0.3]} opened={false} />
                    )}
                    <FloorSchoolBag
                      position={[x - benchWidth / 2 - 0.14, 0.17, z + 0.18]}
                      color={BAG_COLORS[(r * 2 + c) % BAG_COLORS.length]}
                    />
                  </>
                )}
              </group>
            );
          })
        )}

      {/* Optimized supporting classroom students wearing maroon micro-check uniforms */}
      {crowdSeats.map((s) => (
        <CrowdCharacter
          key={s.key}
          position={s.pos}
          rotation={[0, Math.PI, 0]}
          gender={s.gender}
          heightScale={s.heightScale}
          skinTone={s.skinTone}
          hairStyle={s.hairStyle}
          ribbonColor={s.ribbonColor}
          activity={s.activity}
          animOffset={s.animOffset}
          detail={s.detail}
          bagColor={s.bagColor}
        />
      ))}

      {/* Volumetric-style slanted window sunbeams */}
      {m.beamOpacity > 0.02 && (
        <>
          <SunBeam position={[-3.2, 2.0, -1.6]} color={m.sunColor} opacity={m.beamOpacity} />
          <SunBeam position={[-2.9, 2.0, 1.4]} color={m.sunColor} opacity={m.beamOpacity} />
          <SunBeam position={[-3.0, 2.0, 4.2]} color={m.sunColor} opacity={m.beamOpacity * 0.7} />
        </>
      )}

      <DustParticles
        count={rainOutside ? 40 : 95}
        spread={[11, 3.8, 10]}
        origin={[0, 2.0, 1.0]}
        color={mood === "melancholy" || mood === "monsoon" ? "#c8d5e3" : "#ffe6a8"}
        size={0.075}
      />

      {rainOutside && <RainStreaks position={[-7.2, 2.1, 1.0]} />}

      {children}
    </group>
  );
}
