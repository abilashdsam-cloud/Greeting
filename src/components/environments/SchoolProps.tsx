"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getWoodTexture } from "@/lib/textures";

export function WoodenBench({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 2.4,
  highlighted = false,
  onClick,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  highlighted?: boolean;
  onClick?: () => void;
}) {
  const wood = useMemo(() => getWoodTexture("bench"), []);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (glowRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.06;
      glowRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Seat plank */}
      <mesh position={[0, 0.42, 0.18]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.06, 0.36]} />
        <meshStandardMaterial map={wood} roughness={0.72} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.72, 0.35]} rotation={[-0.12, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.2, 0.05]} />
        <meshStandardMaterial map={wood} roughness={0.74} />
      </mesh>
      {/* Desk tabletop (front) */}
      <mesh position={[0, 0.76, -0.32]} rotation={[0.08, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.055, 0.42]} />
        <meshStandardMaterial map={wood} roughness={0.68} />
      </mesh>
      {/* Under-desk book shelf */}
      <mesh position={[0, 0.57, -0.3]} receiveShadow>
        <boxGeometry args={[width - 0.16, 0.035, 0.32]} />
        <meshStandardMaterial map={wood} roughness={0.78} />
      </mesh>
      {/* Left and right timber/iron side frames */}
      {[-width / 2 + 0.14, width / 2 - 0.14].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 0.21, 0.18]} castShadow>
            <boxGeometry args={[0.06, 0.42, 0.06]} />
            <meshStandardMaterial color="#3c2a1e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.38, -0.3]} castShadow>
            <boxGeometry args={[0.06, 0.76, 0.06]} />
            <meshStandardMaterial color="#3c2a1e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.38, 0.34]} castShadow>
            <boxGeometry args={[0.055, 0.76, 0.055]} />
            <meshStandardMaterial color="#3c2a1e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.14, -0.06]}>
            <boxGeometry args={[0.05, 0.05, 0.52]} />
            <meshStandardMaterial color="#3c2a1e" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Interactive golden highlight aura */}
      {highlighted && (
        <mesh ref={glowRef} position={[0, 0.81, -0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width + 0.22, 0.96]} />
          <meshBasicMaterial color="#ffd580" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

export function SteelTiffinBox({
  position = [0, 0.82, -0.3],
  opened = false,
  highlighted = false,
  onClick,
}: {
  position?: [number, number, number];
  opened?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
}) {
  const lidRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (lidRef.current) {
      const targetRot = opened ? -1.45 : 0;
      const targetY = opened ? 0.18 : 0.11;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, 0.1);
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetY, 0.1);
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.8) * 0.12;
      pulseRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Classic South Indian round stainless steel box */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.125, 0.11, 24]} />
        <meshStandardMaterial color="#d2d7de" metalness={0.82} roughness={0.22} />
      </mesh>
      {/* Snacks visible inside once opened */}
      {opened && (
        <group position={[0, 0.12, 0]}>
          <mesh position={[-0.04, 0.015, 0.02]}>
            <cylinderGeometry args={[0.042, 0.042, 0.025, 16]} />
            <meshStandardMaterial color="#f5ebd1" roughness={0.8} />
          </mesh>
          <mesh position={[0.045, 0.018, -0.02]}>
            <cylinderGeometry args={[0.042, 0.042, 0.025, 16]} />
            <meshStandardMaterial color="#f0c878" roughness={0.75} />
          </mesh>
          <mesh position={[0.0, 0.02, 0.045]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color="#d89242" roughness={0.68} />
          </mesh>
        </group>
      )}
      {/* Hinged lid */}
      <group ref={lidRef} position={[0, 0.11, -0.11]}>
        <mesh position={[0, 0.015, 0.11]} castShadow>
          <cylinderGeometry args={[0.136, 0.136, 0.032, 24]} />
          <meshStandardMaterial color="#e0e5ec" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.036, 0.11]}>
          <boxGeometry args={[0.08, 0.014, 0.018]} />
          <meshStandardMaterial color="#b4bcc7" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
      {highlighted && !opened && (
        <mesh ref={pulseRef} position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.16, 0.22, 24]} />
          <meshBasicMaterial color="#ffd580" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export function CeilingFan({ position = [0, 3.85, 0], speed = 1.6 }: { position?: [number, number, number]; speed?: number }) {
  const bladesRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (bladesRef.current) bladesRef.current.rotation.y += delta * speed;
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
        <meshStandardMaterial color="#594a3c" roughness={0.6} />
      </mesh>
      <group ref={bladesRef}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.16, 0.1, 16]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.5} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <mesh position={[0.68, 0, 0]}>
              <boxGeometry args={[1.15, 0.02, 0.16]} />
              <meshStandardMaterial color="#e0d6c5" roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function TropicalTree({
  position = [0, 0, 0],
  scale = 1,
  variant = "gulmohar",
}: {
  position?: [number, number, number];
  scale?: number;
  variant?: "gulmohar" | "green";
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 2.8, 10]} />
        <meshStandardMaterial color="#5a3f2d" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.0, 0]} castShadow>
        <sphereGeometry args={[1.25, 16, 12]} />
        <meshStandardMaterial color={variant === "gulmohar" ? "#4e7a41" : "#3f6e3a"} roughness={0.86} />
      </mesh>
      <mesh position={[0.85, 2.65, 0.3]} castShadow>
        <sphereGeometry args={[0.85, 14, 12]} />
        <meshStandardMaterial color="#5c8a47" roughness={0.86} />
      </mesh>
      <mesh position={[-0.78, 2.7, -0.25]} castShadow>
        <sphereGeometry args={[0.82, 14, 12]} />
        <meshStandardMaterial color="#467339" roughness={0.86} />
      </mesh>
      {variant === "gulmohar" && (
        <>
          <mesh position={[0.45, 3.45, 0.55]}>
            <sphereGeometry args={[0.38, 10, 10]} />
            <meshStandardMaterial color="#d95838" roughness={0.8} />
          </mesh>
          <mesh position={[-0.5, 3.25, 0.5]}>
            <sphereGeometry args={[0.32, 10, 10]} />
            <meshStandardMaterial color="#e06f3b" roughness={0.8} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function SchoolBus({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main yellow body */}
      <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 2.0, 2.05]} />
        <meshStandardMaterial color="#e8b838" roughness={0.45} metalness={0.1} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 2.42, 0]} castShadow>
        <boxGeometry args={[5.2, 0.14, 1.98]} />
        <meshStandardMaterial color="#f2cf68" roughness={0.45} />
      </mesh>
      {/* Side dark blue stripe */}
      <mesh position={[0, 1.15, 1.03]}>
        <boxGeometry args={[5.42, 0.22, 0.02]} />
        <meshStandardMaterial color="#1f3454" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.15, -1.03]}>
        <boxGeometry args={[5.42, 0.22, 0.02]} />
        <meshStandardMaterial color="#1f3454" roughness={0.5} />
      </mesh>
      {/* Windows */}
      {[-1.7, -0.65, 0.4, 1.45].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.72, 1.035]}>
            <boxGeometry args={[0.82, 0.62, 0.02]} />
            <meshStandardMaterial color="#3c5870" roughness={0.2} metalness={0.4} />
          </mesh>
          <mesh position={[x, 1.72, -1.035]}>
            <boxGeometry args={[0.82, 0.62, 0.02]} />
            <meshStandardMaterial color="#3c5870" roughness={0.2} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Front windshield */}
      <mesh position={[2.71, 1.65, 0]}>
        <boxGeometry args={[0.03, 0.85, 1.7]} />
        <meshStandardMaterial color="#38546b" roughness={0.18} metalness={0.45} />
      </mesh>
      {/* Headlights */}
      {[-0.65, 0.65].map((z) => (
        <mesh key={z} position={[2.72, 0.82, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 14]} />
          <meshStandardMaterial color="#fff3cf" emissive="#ffe59e" emissiveIntensity={0.8} />
        </mesh>
      ))}
      {/* Wheels */}
      {[
        [-1.6, 0.46, 0.96],
        [1.6, 0.46, 0.96],
        [-1.6, 0.46, -0.96],
        [1.6, 0.46, -0.96],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.46, 0.46, 0.28, 18]} />
            <meshStandardMaterial color="#201e1c" roughness={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 0.3, 14]} />
            <meshStandardMaterial color="#b8bec7" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function DeskNotebookAndPencil({
  position = [0, 0.8, -0.32],
  coverColor = "#3d6b8e",
}: {
  position?: [number, number, number];
  coverColor?: string;
}) {
  return (
    <group position={position} rotation={[0.08, 0.06, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.28, 0.025, 0.2]} />
        <meshStandardMaterial color={coverColor} roughness={0.8} />
      </mesh>
      <mesh position={[0.0, 0.015, 0]}>
        <boxGeometry args={[0.25, 0.012, 0.175]} />
        <meshStandardMaterial color="#f6efe0" roughness={0.9} />
      </mesh>
      {/* Tiny yellow pencil */}
      <mesh position={[0.17, 0.02, 0.02]} rotation={[Math.PI / 2, 0, -0.25]}>
        <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
        <meshStandardMaterial color="#e6b83a" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function FloorSchoolBag({
  position = [0, 0.18, 0],
  color = "#3b5678",
}: {
  position?: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[0.26, 0.34, 0.16]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}
