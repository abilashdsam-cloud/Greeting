"use client";

import { StylizedCharacter } from "./StylizedCharacter";
import type { AnimationPose, ExpressionType } from "@/types/character";

interface TrioProps {
  boyPose?: AnimationPose;
  boyExpression?: ExpressionType;
  boyRotOffset?: number;
  boyHoldingNotebook?: boolean;
  boyNotebookColor?: string;
  songPose?: AnimationPose;
  songExpression?: ExpressionType;
  songRotOffset?: number;
  songHoldingNotebook?: boolean;
  songNotebookColor?: string;
  otherGirlPose?: AnimationPose;
  otherGirlExpression?: ExpressionType;
  otherGirlRotOffset?: number;
  onSongClick?: () => void;
  onBoyClick?: () => void;
  onOtherGirlClick?: () => void;
  hasBags?: boolean;
}

/**
 * Enforces the EXACT essential Third Standard Section A seating arrangement:
 * Each child faces `-Z` toward the chalkboard (`rotation.y = Math.PI`).
 * From the boy's anatomical perspective facing `-Z`:
 *   - Song sits on his anatomical RIGHT  -> `+X` (+0.78)
 *   - Boy sits in the CENTER             -> `0`
 *   - Other Girl sits on his LEFT        -> `-X` (-0.78)
 *
 * When viewed from the front of the bench (camera at `-Z` looking toward `+Z`):
 *   Screen Left = Song | Center = Boy | Screen Right = Other Girl.
 * Do NOT reverse these coordinates in any Phase 2 scene.
 */
export function ThirdStandardBenchTrio({
  boyPose = "sitting",
  boyExpression = "smiling",
  boyRotOffset = 0,
  boyHoldingNotebook = false,
  boyNotebookColor = "#3d6b8e",
  songPose = "sitting",
  songExpression = "smiling",
  songRotOffset = 0,
  songHoldingNotebook = false,
  songNotebookColor = "#9e4b5a",
  otherGirlPose = "sitting",
  otherGirlExpression = "smiling",
  otherGirlRotOffset = 0,
  onSongClick,
  onBoyClick,
  onOtherGirlClick,
  hasBags = false,
}: TrioProps) {
  return (
    <group>
      {/* Other Girl — Boy's anatomical LEFT (-X) */}
      <StylizedCharacter
        id="introGirl"
        position={[-0.78, 0.08, 0.34]}
        rotation={[0, Math.PI + otherGirlRotOffset, 0]}
        age="std3"
        pose={otherGirlPose}
        expression={otherGirlExpression}
        hasBag={hasBags}
        animOffset={1.9}
        onClick={onOtherGirlClick}
      />

      {/* The Boy — CENTER (0) */}
      <StylizedCharacter
        id="boy"
        position={[0, 0.08, 0.34]}
        rotation={[0, Math.PI + boyRotOffset, 0]}
        age="std3"
        pose={boyPose}
        expression={boyExpression}
        holdingNotebook={boyHoldingNotebook}
        notebookColor={boyNotebookColor}
        hasBag={hasBags}
        animOffset={0.6}
        onClick={onBoyClick}
      />

      {/* Song — Boy's anatomical RIGHT (+X) */}
      <StylizedCharacter
        id="song"
        position={[0.78, 0.08, 0.34]}
        rotation={[0, Math.PI + songRotOffset, 0]}
        age="std3"
        pose={songPose}
        expression={songExpression}
        holdingNotebook={songHoldingNotebook}
        notebookColor={songNotebookColor}
        hasBag={hasBags}
        animOffset={1.2}
        onClick={onSongClick}
      />
    </group>
  );
}
