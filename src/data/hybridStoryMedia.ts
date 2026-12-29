import type { SceneId } from "@/types/story";

export interface HybridMediaShot {
  id: string;
  imageSrc: string;
  /** Actual MP4 animated video clip (plays via CinematicVideoShot when present). */
  videoSrc?: string;
  /** Duration in seconds for multi-shot pacing (ignored as hard cap when video drives playback). */
  durationSec: number;
  motion: {
    scaleFrom: number;
    scaleTo: number;
    xFrom: string;
    xTo: string;
    yFrom: string;
    yTo: string;
  };
  overlayEffect?: "fountainShimmer" | "sunlightGlow" | "subtleDust" | "none";
}

/**
 * Maps Opening + Phase 1 & Phase 2 scenes (`scene-01`..`scene-20`) directly to
 * the new animated MP4 videos and high-resolution cinematic images, completely
 * replacing the old low-poly primitive 3D scenes.
 */
export const HYBRID_STORY_MEDIA: Partial<Record<SceneId, HybridMediaShot[]>> = {
  opening: [
    {
      id: "open-1",
      imageSrc: "/images/cinematic/demoA_01_wide_campus.jpg",
      durationSec: 12,
      motion: { scaleFrom: 1.0, scaleTo: 1.07, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "-1.5%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-01": [
    {
      id: "s01-1",
      imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
      durationSec: 7,
      motion: { scaleFrom: 1.0, scaleTo: 1.06, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "fountainShimmer",
    },
    {
      id: "s01-2",
      imageSrc: "/images/cinematic/ukg_gang_of_four.jpg",
      durationSec: 11,
      motion: { scaleFrom: 1.0, scaleTo: 1.06, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "-0.5%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-02": [
    {
      id: "s02-1",
      imageSrc: "/images/cinematic/ukg_gang_of_four.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.02, scaleTo: 1.07, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
    {
      id: "s02-2",
      imageSrc: "/images/cinematic/demoB_04_desk_notebook_closeup.jpg",
      durationSec: 8,
      motion: { scaleFrom: 1.0, scaleTo: 1.07, xFrom: "0.8%", xTo: "-0.8%", yFrom: "0%", yTo: "-0.5%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-03": [
    {
      id: "s03-1",
      imageSrc: "/images/cinematic/demoC_01_wide_stage.jpg",
      videoSrc: "/videos/scenes/demoC_01_wide_stage.mp4",
      durationSec: 8,
      motion: { scaleFrom: 1.0, scaleTo: 1.02, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "subtleDust",
    },
    {
      id: "s03-2",
      imageSrc: "/images/cinematic/demoC_02_boy_mom_audience.jpg",
      durationSec: 6,
      motion: { scaleFrom: 1.04, scaleTo: 1.0, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "subtleDust",
    },
    {
      id: "s03-3",
      imageSrc: "/images/cinematic/demoC_04_song_closeup_stage.jpg",
      durationSec: 7,
      motion: { scaleFrom: 1.02, scaleTo: 1.08, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "-0.8%" },
      overlayEffect: "subtleDust",
    },
  ],
  "scene-04": [
    {
      id: "s04-1",
      imageSrc: "/images/cinematic/demoB_04_desk_notebook_closeup.jpg",
      durationSec: 9,
      motion: { scaleFrom: 1.0, scaleTo: 1.08, xFrom: "-1%", xTo: "1%", yFrom: "0.8%", yTo: "-0.8%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-05": [
    {
      id: "s05-1",
      imageSrc: "/images/cinematic/demoA_01_wide_campus.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.02, scaleTo: 1.08, xFrom: "-1%", xTo: "1%", yFrom: "0%", yTo: "-1%" },
      overlayEffect: "fountainShimmer",
    },
  ],
  "scene-06": [
    {
      id: "s06-1",
      imageSrc: "/images/cinematic/demoC_02_boy_mom_audience.jpg",
      durationSec: 9,
      motion: { scaleFrom: 1.06, scaleTo: 1.0, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "subtleDust",
    },
  ],
  "scene-07": [
    {
      id: "s07-1",
      imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
      durationSec: 8,
      motion: { scaleFrom: 1.0, scaleTo: 1.08, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "-1%" },
      overlayEffect: "fountainShimmer",
    },
    {
      id: "s07-2",
      imageSrc: "/images/cinematic/demoB_01_wide_classroom.jpg",
      durationSec: 9,
      motion: { scaleFrom: 1.05, scaleTo: 1.0, xFrom: "0.8%", xTo: "-0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "none",
    },
  ],
  "scene-08": [
    {
      id: "s08-1",
      imageSrc: "/images/cinematic/demoB_01_wide_classroom.jpg",
      durationSec: 11,
      motion: { scaleFrom: 1.02, scaleTo: 1.09, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "-1%" },
      overlayEffect: "subtleDust",
    },
  ],
  "scene-09": [
    {
      id: "s09-1",
      imageSrc: "/images/cinematic/demoB_03_song_boy_closeup.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.06, scaleTo: 1.0, xFrom: "0.8%", xTo: "-0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-10": [
    {
      id: "s10-1",
      imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.4, scaleTo: 1.54, xFrom: "0%", xTo: "0%", yFrom: "6%", yTo: "8%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-11": [
    {
      id: "s11-1",
      imageSrc: "/images/cinematic/demoA_01_wide_campus.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.0, scaleTo: 1.06, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-12": [
    {
      id: "s12-1",
      imageSrc: "/images/cinematic/demoB_02_trio_medium.jpg",
      videoSrc: "/videos/scenes/demoB_02_trio_medium.mp4",
      durationSec: 8,
      motion: { scaleFrom: 1.0, scaleTo: 1.02, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-13": [
    {
      id: "s13-1",
      imageSrc: "/images/cinematic/demoB_02_trio_medium.jpg",
      videoSrc: "/videos/scenes/demoB_02_trio_medium.mp4",
      durationSec: 8,
      motion: { scaleFrom: 1.0, scaleTo: 1.02, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-14": [
    {
      id: "s14-1",
      imageSrc: "/images/cinematic/demoB_04_desk_notebook_closeup.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.0, scaleTo: 1.08, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "-0.8%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-15": [
    {
      id: "s15-1",
      imageSrc: "/images/cinematic/demoB_01_wide_classroom.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.02, scaleTo: 1.08, xFrom: "-1%", xTo: "1%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-16": [
    {
      id: "s16-1",
      imageSrc: "/images/cinematic/demoB_02_trio_medium.jpg",
      videoSrc: "/videos/scenes/demoB_02_trio_medium.mp4",
      durationSec: 8,
      motion: { scaleFrom: 1.0, scaleTo: 1.02, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-17": [
    {
      id: "s17-1",
      imageSrc: "/images/cinematic/demoB_04_desk_notebook_closeup.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.04, scaleTo: 1.0, xFrom: "0.6%", xTo: "-0.6%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-18": [
    {
      id: "s18-1",
      imageSrc: "/images/cinematic/demoA_01_wide_campus.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.0, scaleTo: 1.06, xFrom: "0.8%", xTo: "-0.8%", yFrom: "0%", yTo: "-0.6%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-19": [
    {
      id: "s19-1",
      imageSrc: "/images/cinematic/demoB_03_song_boy_closeup.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.0, scaleTo: 1.07, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "sunlightGlow",
    },
  ],
  "scene-20": [
    {
      id: "s20-1",
      imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
      durationSec: 10,
      motion: { scaleFrom: 1.06, scaleTo: 1.0, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
      overlayEffect: "fountainShimmer",
    },
  ],
};
