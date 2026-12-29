"use client";

import { useMemo } from "react";
import { CrowdCharacter, type CrowdHairStyle } from "@/components/characters/CrowdCharacter";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { DustParticles } from "@/components/cinematic/AtmosphericEffects";
import { CROWD_CONFIG } from "@/data/crowd";
import {
  getDoorSignTexture,
  getPlasterWallTexture,
  getTerracottaRoofTexture,
  getTerrazzoFloorTexture,
  getWoodTexture,
} from "@/lib/textures";
import { TropicalTree } from "./SchoolProps";
import { WaterFountain } from "./WaterFountain";

interface CorridorProps {
  mode: "exterior" | "corridor";
  mood?: "morning" | "warm" | "melancholy";
  showSectionDoors?: boolean;
  highlightDoor?: "A" | "B" | "both" | null;
  onSelectDoor?: (section: "A" | "B") => void;
  populated?: boolean;
  children?: React.ReactNode;
}

const CAMPUS_SKIN = ["#c89066", "#ba8056", "#d29d72", "#ab734b", "#c0885e"];
const CAMPUS_HAIR_GIRL: CrowdHairStyle[] = ["twinBraids", "ponytail", "bob"];
const CAMPUS_HAIR_BOY: CrowdHairStyle[] = ["short", "curly"];
const CAMPUS_BAGS = ["#364f70", "#7d3e48", "#3b6656", "#8c6132", "#4b436e"];

/**
 * Reusable modern South Indian primary school exterior, courtyard with animated
 * water fountain, portico, corridor, and active student/teacher crowd.
 */
export function SchoolExteriorAndCorridor({
  mode,
  mood = "warm",
  showSectionDoors = false,
  highlightDoor = null,
  onSelectDoor,
  populated = true,
  children,
}: CorridorProps) {
  const wallTex = useMemo(() => getPlasterWallTexture("#f0e4ce", "#d5c0a0"), []);
  const roofTex = useMemo(() => getTerracottaRoofTexture(), []);
  const floorTex = useMemo(() => getTerrazzoFloorTexture("#d0c2ab"), []);
  const doorTex = useMemo(() => getWoodTexture("door"), []);
  const signA = useMemo(() => getDoorSignTexture("SECTION A", "Std III • Song's Class", "#f5ce7d"), []);
  const signB = useMemo(() => getDoorSignTexture("SECTION B", "Std III • Best Friend", "#b6cde6"), []);
  const schoolSign = useMemo(
    () => getDoorSignTexture("PRIMARY SCHOOL", "Since 2008 • Welcome", "#f3d18a"),
    []
  );

  const sky = mood === "melancholy" ? "#98a9ba" : mood === "morning" ? "#cfe3f5" : "#f5d7a3";
  const sun = mood === "melancholy" ? "#c8d5e2" : "#ffe2a8";

  const campusCount = Math.min(CROWD_CONFIG.campusStudentCount, 18);

  return (
    <group>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 18, 44]} />

      <hemisphereLight args={[sky, "#6b5a42", mood === "melancholy" ? 0.55 : 0.85]} />
      <directionalLight
        position={[-8, 9, 8]}
        color={sun}
        intensity={mood === "melancholy" ? 1.1 : 2.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Ground courtyard */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[42, 30]} />
        <meshStandardMaterial
          map={mode === "corridor" ? floorTex : undefined}
          color={mode === "corridor" ? "#d5c6ad" : "#c4b092"}
          roughness={0.86}
        />
      </mesh>

      {mode === "exterior" ? (
        <group>
          {/* Modern school paved walkway leading to the portico */}
          <mesh position={[0, 0.012, 2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[4.4, 11]} />
            <meshStandardMaterial color="#d8cfbf" roughness={0.85} />
          </mesh>

          {/* Main two-storey modern primary school wing */}
          <mesh position={[0, 3.3, -5.8]} castShadow receiveShadow>
            <boxGeometry args={[18, 6.6, 3.6]} />
            <meshStandardMaterial map={wallTex} roughness={0.88} />
          </mesh>
          {/* Architectural vertical terracotta accent fins */}
          {[-7.2, -4.8, 4.8, 7.2].map((x) => (
            <mesh key={x} position={[x, 3.3, -3.95]} castShadow>
              <boxGeometry args={[0.28, 6.4, 0.35]} />
              <meshStandardMaterial color="#ad5c3e" roughness={0.82} />
            </mesh>
          ))}
          {/* Upper floor sleek tinted classroom windows */}
          {[-6.0, -3.2, 0, 3.2, 6.0].map((x) => (
            <mesh key={`win-${x}`} position={[x, 4.9, -3.96]}>
              <boxGeometry args={[1.9, 1.35, 0.08]} />
              <meshStandardMaterial color="#4b687d" metalness={0.35} roughness={0.28} />
            </mesh>
          ))}
          {/* Ochre lower plinth band */}
          <mesh position={[0, 0.55, -3.96]}>
            <boxGeometry args={[18.05, 1.1, 0.1]} />
            <meshStandardMaterial color="#b96d49" roughness={0.86} />
          </mesh>
          {/* Sloped modern portico overhang roof */}
          <mesh position={[0, 3.65, -2.5]} rotation={[0.22, 0, 0]} castShadow>
            <boxGeometry args={[18.4, 0.22, 3.6]} />
            <meshStandardMaterial map={roofTex} roughness={0.82} />
          </mesh>
          {/* Clean white portico columns */}
          {[-6.5, -3.25, 0, 3.25, 6.5].map((x) => (
            <group key={x} position={[x, 0, -1.6]}>
              <mesh position={[0, 1.75, 0]} castShadow>
                <boxGeometry args={[0.34, 3.5, 0.34]} />
                <meshStandardMaterial color="#f5ebd8" roughness={0.84} />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[0.46, 0.5, 0.46]} />
                <meshStandardMaterial color="#a85e3e" roughness={0.88} />
              </mesh>
            </group>
          ))}

          {/* Hanging brass school bell */}
          <group position={[1.65, 2.75, -1.4]}>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
              <meshStandardMaterial color="#4a3828" />
            </mesh>
            <mesh>
              <coneGeometry args={[0.18, 0.28, 16]} />
              <meshStandardMaterial color="#cfa049" metalness={0.78} roughness={0.28} />
            </mesh>
          </group>

          {/* Main school entrance glass-wood doors */}
          <mesh position={[0, 1.35, -3.96]}>
            <boxGeometry args={[2.3, 2.7, 0.14]} />
            <meshStandardMaterial map={doorTex} roughness={0.7} />
          </mesh>
          <mesh position={[0, 3.05, -3.86]}>
            <planeGeometry args={[4.4, 1.0]} />
            <meshStandardMaterial map={schoolSign} roughness={0.68} />
          </mesh>

          {/* Courtyard manicured planter beds */}
          {[-5.2, 5.2].map((x) => (
            <group key={`planter-${x}`} position={[x, 0.22, 0.9]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[2.6, 0.44, 1.3]} />
                <meshStandardMaterial color="#d8cec0" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[2.35, 0.12, 1.05]} />
                <meshStandardMaterial color="#4e7d43" roughness={0.95} />
              </mesh>
            </group>
          ))}

          {/* Signature animated courtyard water fountain */}
          <WaterFountain position={[4.1, 0, 3.6]} />

          {/* Courtyard trees */}
          <TropicalTree position={[-8.6, 0, 1.5]} scale={1.18} variant="gulmohar" />
          <TropicalTree position={[8.9, 0, 1.8]} scale={1.08} variant="green" />

          {/* Populated lively school campus */}
          {populated && (
            <>
              {/* Students walking near the water fountain */}
              <CrowdCharacter
                position={[2.4, 0, 3.6]}
                rotation={[0, 1.1, 0]}
                gender="girl"
                heightScale={0.85}
                skinTone={CAMPUS_SKIN[0]}
                hairStyle="twinBraids"
                activity="walking"
                hasBag
                bagColor={CAMPUS_BAGS[1]}
                walkRangeX={0.9}
                walkSpeed={0.55}
                animOffset={0.4}
              />
              <CrowdCharacter
                position={[5.7, 0, 3.1]}
                rotation={[0, -0.8, 0]}
                gender="boy"
                heightScale={0.9}
                skinTone={CAMPUS_SKIN[2]}
                hairStyle="short"
                activity="talking"
                hasBag
                bagColor={CAMPUS_BAGS[0]}
                animOffset={1.3}
              />
              <CrowdCharacter
                position={[4.2, 0, 5.5]}
                rotation={[0, Math.PI, 0]}
                gender="girl"
                heightScale={0.84}
                skinTone={CAMPUS_SKIN[3]}
                hairStyle="ponytail"
                activity="talking"
                hasBag
                bagColor={CAMPUS_BAGS[2]}
                animOffset={2.1}
              />

              {/* Group of children playing in the left courtyard */}
              <CrowdCharacter
                position={[-4.2, 0, 3.6]}
                rotation={[0, 0.8, 0]}
                gender="boy"
                heightScale={0.86}
                skinTone={CAMPUS_SKIN[1]}
                hairStyle="curly"
                activity="playing"
                hasBag
                bagColor={CAMPUS_BAGS[3]}
                animOffset={0.2}
              />
              <CrowdCharacter
                position={[-3.3, 0, 4.1]}
                rotation={[0, -1.2, 0]}
                gender="girl"
                heightScale={0.82}
                skinTone={CAMPUS_SKIN[4]}
                hairStyle="bob"
                activity="playing"
                hasBag
                bagColor={CAMPUS_BAGS[4]}
                animOffset={0.9}
              />
              <CrowdCharacter
                position={[-5.1, 0, 4.4]}
                rotation={[0, 0.5, 0]}
                gender="boy"
                heightScale={0.92}
                skinTone={CAMPUS_SKIN[2]}
                hairStyle="short"
                activity="playing"
                animOffset={1.7}
              />

              {/* Children walking toward the school entrance carrying bags */}
              {Array.from({ length: Math.max(0, campusCount - 10) }, (_, i) => {
                const gender: "boy" | "girl" = i % 2 === 0 ? "girl" : "boy";
                return (
                  <CrowdCharacter
                    key={`enter-${i}`}
                    position={[-1.9 + i * 0.9, 0, -0.4 + (i % 3) * 1.15]}
                    rotation={[0, Math.PI + (i % 2 === 0 ? 0.12 : -0.12), 0]}
                    gender={gender}
                    heightScale={0.8 + (i % 4) * 0.04}
                    skinTone={CAMPUS_SKIN[i % CAMPUS_SKIN.length]}
                    hairStyle={gender === "girl" ? CAMPUS_HAIR_GIRL[i % 3] : CAMPUS_HAIR_BOY[i % 2]}
                    activity="walking"
                    hasBag
                    bagColor={CAMPUS_BAGS[i % CAMPUS_BAGS.length]}
                    animOffset={i * 0.8}
                    detail={i > 3 ? "far" : "mid"}
                  />
                );
              })}

              {/* Teacher walking calmly along the portico */}
              <StylizedCharacter
                id="teacher"
                position={[-2.2, 0, -2.5]}
                rotation={[0, Math.PI / 2, 0]}
                age="adult"
                outfit="teacherSaree"
                pose="walking"
                expression="smiling"
                animOffset={0.5}
              />
            </>
          )}
        </group>
      ) : (
        <group>
          {/* Corridor back wall */}
          <mesh position={[0, 2.1, -2.5]} receiveShadow>
            <boxGeometry args={[19, 4.2, 0.24]} />
            <meshStandardMaterial map={wallTex} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.56, -2.37]}>
            <boxGeometry args={[19, 1.12, 0.04]} />
            <meshStandardMaterial color="#4c6e62" roughness={0.85} />
          </mesh>
          <mesh position={[0, 4.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[19, 6]} />
            <meshStandardMaterial color="#efe3cc" roughness={0.92} />
          </mesh>
          {/* Corridor pillars */}
          {[-6, -3, 0, 3, 6].map((x) => (
            <mesh key={x} position={[x, 2.0, 2.4]} castShadow>
              <boxGeometry args={[0.38, 4.0, 0.38]} />
              <meshStandardMaterial color="#efe0c2" roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[0, 1.8, 6.2]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[30, 10]} />
            <meshBasicMaterial color={sky} />
          </mesh>
          <TropicalTree position={[-5.2, 0, 4.4]} scale={0.95} variant="gulmohar" />
          <TropicalTree position={[5.6, 0, 4.6]} scale={0.9} variant="green" />

          {/* Background students & teacher walking gently through the corridor */}
          {populated && (
            <>
              <CrowdCharacter
                position={[-4.4, 0, -0.8]}
                rotation={[0, Math.PI / 2, 0]}
                gender="girl"
                heightScale={0.86}
                skinTone={CAMPUS_SKIN[0]}
                hairStyle="twinBraids"
                activity="walking"
                hasBag
                bagColor={CAMPUS_BAGS[1]}
                walkRangeX={1.6}
                walkSpeed={0.45}
                animOffset={0.3}
              />
              <CrowdCharacter
                position={[4.2, 0, -0.6]}
                rotation={[0, -Math.PI / 2, 0]}
                gender="boy"
                heightScale={0.9}
                skinTone={CAMPUS_SKIN[2]}
                hairStyle="short"
                activity="walking"
                hasBag
                bagColor={CAMPUS_BAGS[0]}
                walkRangeX={1.4}
                walkSpeed={0.5}
                animOffset={1.2}
              />
              <CrowdCharacter
                position={[0.6, 0, -1.55]}
                rotation={[0, 0.4, 0]}
                gender="girl"
                heightScale={0.88}
                skinTone={CAMPUS_SKIN[3]}
                hairStyle="ponytail"
                activity="talking"
                detail="far"
                animOffset={0.8}
              />
            </>
          )}

          {/* Section A & Section B classroom doors */}
          {showSectionDoors && (
            <>
              {(["A", "B"] as const).map((sec) => {
                const x = sec === "A" ? -2.6 : 2.6;
                const isLit = highlightDoor === "both" || highlightDoor === sec;
                return (
                  <group
                    key={sec}
                    position={[x, 0, -2.32]}
                    onClick={(e) => {
                      if (onSelectDoor) {
                        e.stopPropagation();
                        onSelectDoor(sec);
                      }
                    }}
                  >
                    <mesh position={[0, 1.35, 0]}>
                      <boxGeometry args={[1.68, 2.75, 0.14]} />
                      <meshStandardMaterial color="#3c2516" roughness={0.75} />
                    </mesh>
                    <mesh position={[0, 1.32, 0.04]} castShadow>
                      <boxGeometry args={[1.42, 2.55, 0.09]} />
                      <meshStandardMaterial
                        map={doorTex}
                        emissive={isLit ? "#d99d43" : "#000000"}
                        emissiveIntensity={isLit ? 0.2 : 0}
                        roughness={0.68}
                      />
                    </mesh>
                    <mesh position={[0.48, 1.25, 0.11]}>
                      <sphereGeometry args={[0.055, 10, 10]} />
                      <meshStandardMaterial color="#e0b861" metalness={0.8} roughness={0.25} />
                    </mesh>
                    <mesh position={[0, 3.05, 0.05]}>
                      <planeGeometry args={[2.0, 0.85]} />
                      <meshStandardMaterial map={sec === "A" ? signA : signB} roughness={0.7} />
                    </mesh>
                  </group>
                );
              })}
            </>
          )}
        </group>
      )}

      <DustParticles
        count={70}
        spread={[15, 3.8, 9]}
        origin={[0, 2.0, 0]}
        color={mood === "melancholy" ? "#cbd7e5" : "#ffe6ad"}
      />

      {children}
    </group>
  );
}
