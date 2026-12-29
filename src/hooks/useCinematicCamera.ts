"use client";

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";

interface UseCinematicCameraOptions {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
  duration?: number;
  ease?: string;
  reducedMotion?: boolean;
  subtleDrift?: number;
}

/**
 * Smooth GSAP-driven cinematic camera mover with gentle handheld film breathing.
 */
export function useCinematicCamera({
  position,
  target,
  fov = 40,
  duration = 1.8,
  ease = "power2.inOut",
  reducedMotion = false,
  subtleDrift = 0.08,
}: UseCinematicCameraOptions) {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(...target));
  const basePos = useRef(new THREE.Vector3(...position));
  const animOffset = useRef({ x: 0, y: 0, z: 0 });
  const mounted = useRef(false);

  const px = position[0];
  const py = position[1];
  const pz = position[2];
  const tx = target[0];
  const ty = target[1];
  const tz = target[2];

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (!mounted.current || reducedMotion) {
      mounted.current = true;
      basePos.current.set(px, py, pz);
      lookTarget.current.set(tx, ty, tz);
      cam.position.set(px, py, pz);
      if ("fov" in cam && cam.fov !== fov) {
        cam.fov = fov;
        cam.updateProjectionMatrix();
      }
      cam.lookAt(lookTarget.current);
      return;
    }

    const posTween = gsap.to(basePos.current, {
      x: px,
      y: py,
      z: pz,
      duration,
      ease,
    });
    const targetTween = gsap.to(lookTarget.current, {
      x: tx,
      y: ty,
      z: tz,
      duration,
      ease,
    });
    let fovTween: gsap.core.Tween | null = null;
    if ("fov" in cam) {
      fovTween = gsap.to(cam, {
        fov,
        duration,
        ease,
        onUpdate: () => cam.updateProjectionMatrix(),
      });
    }

    return () => {
      posTween.kill();
      targetTween.kill();
      fovTween?.kill();
    };
  }, [camera, px, py, pz, tx, ty, tz, fov, duration, ease, reducedMotion]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!reducedMotion && subtleDrift > 0) {
      animOffset.current.x = Math.sin(t * 0.42) * subtleDrift;
      animOffset.current.y = Math.cos(t * 0.31) * subtleDrift * 0.55;
      animOffset.current.z = Math.sin(t * 0.27) * subtleDrift * 0.4;
    } else {
      animOffset.current.x = 0;
      animOffset.current.y = 0;
      animOffset.current.z = 0;
    }
    camera.position.set(
      basePos.current.x + animOffset.current.x,
      basePos.current.y + animOffset.current.y,
      basePos.current.z + animOffset.current.z
    );
    camera.lookAt(lookTarget.current);
  });
}
