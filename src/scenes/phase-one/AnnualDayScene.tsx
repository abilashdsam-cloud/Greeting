"use client";

import { GroupDanceStage } from "@/components/characters/GroupDancer";
import { StylizedCharacter } from "@/components/characters/StylizedCharacter";
import { AuditoriumStage } from "@/components/environments/AuditoriumStage";
import { HomeLivingRoom } from "@/components/environments/HomeLivingRoom";
import { CROWD_CONFIG } from "@/data/crowd";
import { useCinematicCamera } from "@/hooks/useCinematicCamera";
import { useStoryStore } from "@/store/useStoryStore";
import type { SceneComponentProps } from "@/types/scene";

/**
 * Scene 06 — The Annual Day He Couldn't Miss (First Standard)
 * Starts with the crying disappointed boy at home, then progresses to the
 * fully populated Annual Day auditorium where he arrives with his friend's family
 * and watches Song perform in a configurable festive group dance costume
 * (NOT the UKG white angel frock).
 */
export default function AnnualDayScene({ elapsed, reducedMotion }: SceneComponentProps) {
  const step = useStoryStore((s) => s.interactions.annualDayStep);
  const atVenue = step >= 3;
  const audienceShot = atVenue && Math.floor(elapsed / 5.0) % 2 === 1 && elapsed > 4;

  useCinematicCamera({
    position: !atVenue
      ? [-0.4, 1.55, 2.65]
      : audienceShot
      ? [-1.35, 1.42, 0.25]
      : [0.5, 2.35, 5.2],
    target: !atVenue
      ? [0.3, 0.9, -1.6]
      : audienceShot
      ? [-0.4, 1.0, 1.9]
      : [0, 1.5, -2.4],
    fov: !atVenue ? 40 : audienceShot ? 36 : 44,
    duration: 1.9,
    reducedMotion,
  });

  if (!atVenue) {
    return (
      <HomeLivingRoom mood={step === 0 ? "melancholy" : "evening"}>
        <StylizedCharacter
          id="boy"
          position={[0.1, 0, -1.35]}
          rotation={[0, 0.2, 0]}
          age="std1"
          outfit="casualHome"
          pose={step <= 1 ? "crying" : "smiling"}
          expression={step <= 1 ? "crying" : "smiling"}
          animOffset={0.4}
        />
        <StylizedCharacter
          id="mother"
          position={[1.15, 0, -1.55]}
          rotation={[0, -0.45, 0]}
          age="adult"
          outfit="parentSaree"
          pose={step === 2 ? "smiling" : "talking"}
          expression={step === 2 ? "smiling" : "neutral"}
          animOffset={0.9}
        />
        <StylizedCharacter
          id="father"
          position={[-0.95, 0, -1.55]}
          rotation={[0, 0.45, 0]}
          age="adult"
          outfit="parentShirt"
          pose={step === 2 ? "smiling" : "idle"}
          expression={step === 2 ? "smiling" : "neutral"}
          animOffset={1.3}
        />
      </HomeLivingRoom>
    );
  }

  return (
    <AuditoriumStage
      curtainOpen
      festive
      applauding={elapsed > 17}
      reservedSeats={["0-3", "0-4", "0-5"]}
    >
      {/* Group Annual Day performance — configurable festive costume (NOT the UKG angel frock) */}
      <GroupDanceStage
        totalDancers={CROWD_CONFIG.annualDayDancerCount}
        elapsed={elapsed}
        isOpen
        mode="annualDay"
        age="std1"
        supportingDressColor={CROWD_CONFIG.annualDaySupportingCostume.primaryColor}
        supportingTrimColor={CROWD_CONFIG.annualDaySupportingCostume.secondaryColor}
        showSupportingWings={false}
        songOutfit="annualDayCostume"
      />

      {/* Boy arrived happily with his friend's family in the populated auditorium */}
      <StylizedCharacter
        id="friendsFather"
        position={[-1.35, 0, 1.85]}
        rotation={[0, Math.PI - 0.1, 0]}
        age="adult"
        outfit="parentShirt"
        pose="sitting"
        expression="smiling"
        animOffset={1.0}
      />
      <StylizedCharacter
        id="boy"
        position={[-0.4, 0.08, 1.85]}
        rotation={[0, Math.PI, 0]}
        age="std1"
        outfit="casualHome"
        pose="sitting"
        expression="laughing"
        animOffset={0.5}
      />
      <StylizedCharacter
        id="friendsMother"
        position={[0.55, 0, 1.85]}
        rotation={[0, Math.PI + 0.1, 0]}
        age="adult"
        outfit="parentSaree"
        pose="sitting"
        expression="smiling"
        animOffset={1.4}
      />
    </AuditoriumStage>
  );
}
