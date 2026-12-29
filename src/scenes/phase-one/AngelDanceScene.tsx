"use client";

import { useEffect, useRef } from "react";
import { GroupDanceStage } from "@/components/characters/GroupDancer";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { AuditoriumStage } from "@/components/environments/AuditoriumStage";
import { CROWD_CONFIG } from "@/data/crowd";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { audioEngine } from "@/lib/audioEngine";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 03 — The Little Angel (UKG Group Dance)
 * Implements the full 10-shot cinematic camera sequence highlighting Song
 * naturally inside the coordinated group of little girls wearing white frocks:
 *  1. Wide stage & all dancers
 *  2. Full group coordinated choreography
 *  3. Boy watching beside his mother
 *  4. Over-the-shoulder view from the boy's perspective
 *  5. Slow zoom towards Song among the dancers
 *  6. Tighter DOF-style framing with dancers still visible
 *  7. Close-up of Song performing in her white angel frock
 *  8. Return to wide shot of the complete group
 *  9. Boy smiling & watching
 * 10. Entire audience applauding
 */
export default function AngelDanceScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const curtainOpened = useStoryStore((s) => s.interactions.curtainOpened);
  const updateInteraction = useStoryStore((s) => s.updateInteraction);
  const setElapsed = useStoryStore((s) => s.setElapsed);
  const applausePlayed = useRef(false);

  const open = curtainOpened;
  const shot = !open ? 0 : Math.min(10, Math.floor(elapsed / 2.4) + 1);
  const isApplauding = open && shot >= 10;

  useEffect(() => {
    if (isApplauding && !applausePlayed.current) {
      applausePlayed.current = true;
      audioEngine.playEffect("applause");
    }
  }, [isApplauding]);

  // Exact 10-shot camera choreography
  let camPos: [number, number, number] = [0, 2.35, 6.2];
  let camTarget: [number, number, number] = [0, 1.55, -2.5];
  let fov = 42;

  switch (shot) {
    case 0: // Closed curtain
      camPos = [0, 2.35, 6.4];
      camTarget = [0, 1.7, -1.6];
      fov = 40;
      break;
    case 1: // Shot 1: Wide shot of stage & entire group
      camPos = [0, 2.65, 6.8];
      camTarget = [0, 1.55, -2.6];
      fov = 46;
      break;
    case 2: // Shot 2: Full group choreography slow lateral glide
      camPos = [-2.2 + (elapsed % 2.4) * 1.35, 2.2, 4.4];
      camTarget = [0, 1.45, -2.5];
      fov = 42;
      break;
    case 3: // Shot 3: Boy watching beside his mother in populated audience
      camPos = [-1.45, 1.38, 0.35];
      camTarget = [-0.95, 1.0, 2.4];
      fov = 38;
      break;
    case 4: // Shot 4: Over-the-shoulder from the boy's perspective toward the group
      camPos = [-1.25, 1.42, 3.05];
      camTarget = [0, 1.5, -2.2];
      fov = 40;
      break;
    case 5: // Shot 5: Slow zoom towards Song among the dancers
      camPos = [-0.3, 1.72, 1.9];
      camTarget = [0, 1.48, -2.0];
      fov = 34;
      break;
    case 6: // Shot 6: Subtle depth-of-field compression keeping group visible
      camPos = [0.25, 1.66, 0.9];
      camTarget = [0, 1.48, -2.0];
      fov = 30;
      break;
    case 7: // Shot 7: Intimate close-up of Song performing in her white angel frock
      camPos = [0.1, 1.6, 0.25];
      camTarget = [0, 1.52, -2.0];
      fov = 26;
      break;
    case 8: // Shot 8: Return to wide shot of the complete group dance
      camPos = [0.8, 2.55, 6.4];
      camTarget = [0, 1.5, -2.6];
      fov = 45;
      break;
    case 9: // Shot 9: Boy smiling warmly watching the performance
      camPos = [-1.35, 1.28, 0.55];
      camTarget = [-1.25, 1.0, 1.85];
      fov = 32;
      break;
    default: // Shot 10: Entire audience applauding
      camPos = [2.8, 2.6, 7.6];
      camTarget = [0, 1.3, 0.2];
      fov = 46;
      break;
  }

  useCinematicCamera({
    position: camPos,
    target: camTarget,
    fov,
    duration: shot === 5 || shot === 6 ? 2.1 : 1.5,
    reducedMotion,
  });

  const handleOpenCurtain = () => {
    setElapsed(0);
    updateInteraction("curtainOpened", true);
    audioEngine.playEffect("curtain");
  };

  return (
    <AuditoriumStage
      curtainOpen={open}
      applauding={isApplauding}
      reservedSeats={["0-3", "0-4"]}
      onCurtainClick={handleOpenCurtain}
    >
      {/* Coordinated group dance of 6–10 little girls (configurable in CROWD_CONFIG) */}
      <GroupDanceStage
        totalDancers={CROWD_CONFIG.angelGroupDancerCount}
        elapsed={elapsed}
        isOpen={open}
        mode="angel"
        age="ukg"
        supportingDressColor={CROWD_CONFIG.angelSupportingCostume.dressColor}
        supportingTrimColor={CROWD_CONFIG.angelSupportingCostume.trimColor}
        showSupportingWings={CROWD_CONFIG.angelSupportingCostume.showWings}
        songOutfit="whiteAngelFrock"
      />

      {/* Boy sitting happily beside his mother among the populated audience */}
      <StylizedCharacter
        id="boy"
        position={[-1.35, 0.08, 1.85]}
        rotation={[0, Math.PI, 0]}
        age="ukg"
        pose="sitting"
        expression={open ? (shot >= 9 ? "laughing" : "smiling") : "neutral"}
        animOffset={0.6}
      />
      <StylizedCharacter
        id="mother"
        position={[-0.4, 0.0, 1.85]}
        rotation={[0, Math.PI - 0.1, 0]}
        age="adult"
        outfit="parentSaree"
        pose="sitting"
        expression="smiling"
        animOffset={1.2}
      />
    </AuditoriumStage>
  );
}
