import type { MusicMood } from "@/types/story";

export interface CinematicShot {
  id: string;
  label: string;
  shotType:
    | "Wide Establishing"
    | "Medium Tracking"
    | "Medium Close-Up"
    | "Emotional Close-Up"
    | "Over-the-Shoulder"
    | "Reaction Shot"
    | "Object Close-Up";
  imageSrc: string;
  /** Optional short MP4/WebM AI-animated video clip. Falls back cleanly to imageSrc when absent. */
  videoSrc?: string;
  durationSec: number;
  narration?: string;
  speaker?: string;
  dialogue?: string;
  /** Gentle multi-plane camera motion vector */
  motion: {
    scaleFrom: number;
    scaleTo: number;
    xFrom: string;
    xTo: string;
    yFrom: string;
    yTo: string;
  };
  overlayEffect?: "fountainShimmer" | "sunlightGlow" | "stageCurtains" | "subtleDust" | "none";
}

export interface CinematicDemoConfig {
  id: "demoA" | "demoB" | "demoC";
  badge: string;
  title: string;
  subtitle: string;
  musicMood: MusicMood;
  requiresCurtainOpen?: boolean;
  note: string;
  shots: CinematicShot[];
}

export const ORIGINAL_VIDEO_REFERENCES = [
  {
    id: "ukg-angel-original",
    label: "UKG Little Angel Group Dance (Original Reference)",
    expectedPath: "/videos/references/ukg_angel_ref.mp4",
    resolutionNote: "Below 360p — Song's exact position is NOT yet confirmed.",
    status: "pending" as const,
  },
  {
    id: "std1-annual-original",
    label: "First Standard Annual Day (Original Reference)",
    expectedPath: "/videos/references/std1_annual_day_ref.mp4",
    resolutionNote: "Below 360p — costume & position pending confirmation.",
    status: "pending" as const,
  },
];

export const CINEMATIC_DEMOS: Record<"demoA" | "demoB" | "demoC", CinematicDemoConfig> = {
  demoA: {
    id: "demoA",
    badge: "Demo A • Dharani School & Fountain",
    title: "Where Every Morning Began",
    subtitle: "Dharani Matriculation Higher Secondary School • Circa 2008",
    musicMood: "firstMeeting",
    note: "Uses the fresh stylized 3D animated recreation of Dharani Matriculation Higher Secondary School (based directly on the original photo), framing the turquoise arched fountain unobstructed across three cinematic shots.",
    shots: [
      {
        id: "a-0",
        label: "01 • The Real School & Fountain",
        shotType: "Wide Establishing",
        imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
        durationSec: 5.5,
        narration:
          "Dharani Matriculation Higher Secondary School — where our story began.",
        motion: { scaleFrom: 1.0, scaleTo: 1.05, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
        overlayEffect: "fountainShimmer",
      },
      {
        id: "a-1",
        label: "02 • Signature Turquoise Fountain",
        shotType: "Medium Close-Up",
        imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
        durationSec: 5.0,
        narration:
          "Morning sunlight sparkling across the curved arches and rushing fountain water.",
        motion: { scaleFrom: 1.48, scaleTo: 1.62, xFrom: "0%", xTo: "0%", yFrom: "-16%", yTo: "-19%" },
        overlayEffect: "fountainShimmer",
      },
      {
        id: "a-2",
        label: "03 • Entrance Portico",
        shotType: "Medium Tracking",
        imageSrc: "/images/cinematic/demoA_00_dharani_animated.jpg",
        durationSec: 5.0,
        narration:
          "Up through the red-tiled portico, every morning felt like the start of a new adventure.",
        motion: { scaleFrom: 1.45, scaleTo: 1.6, xFrom: "0%", xTo: "0%", yFrom: "6%", yTo: "9%" },
        overlayEffect: "sunlightGlow",
      },
    ],
  },
  demoB: {
    id: "demoB",
    badge: "Demo B • Third Standard Classroom Trio",
    title: "Between Two Friends",
    subtitle: "Song (Left) • Boy (Center) • Friend (Right)",
    musicMood: "classroomPlayful",
    note: "Multi-shot sequence preserving exact anatomical seating (viewer's left / boy's anatomical right = Song with short brown bob; center = Boy; viewer's right / boy's anatomical left = Friend with red headband). Shot 02 (The Three Friends) plays an actual animated H.264 MP4 video clip (8.0s, 1280×720); shots 01, 03, and 04 remain temporary 2.5D animated keyframes until their MP4/WebM clips are added.",
    shots: [
      {
        id: "b-1",
        label: "01 • Populated Classroom",
        shotType: "Wide Establishing",
        imageSrc: "/images/cinematic/demoB_01_wide_classroom.jpg",
        durationSec: 5.0,
        narration:
          "Thirty little classmates, rows of sunlit wooden benches, and one noisy bench right in the middle.",
        motion: { scaleFrom: 1.0, scaleTo: 1.07, xFrom: "-1%", xTo: "1%", yFrom: "0%", yTo: "-0.8%" },
        overlayEffect: "sunlightGlow",
      },
      {
        id: "b-2",
        label: "02 • The Three Friends",
        shotType: "Medium Close-Up",
        imageSrc: "/images/cinematic/demoB_02_trio_medium.jpg",
        videoSrc: "/videos/scenes/demoB_02_trio_medium.mp4",
        durationSec: 8.0,
        narration:
          "There I was, sitting between two friends — you on my right and another friend on my left.",
        motion: { scaleFrom: 1.0, scaleTo: 1.02, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
        overlayEffect: "sunlightGlow",
      },
      {
        id: "b-3",
        label: "03 • Whispers & Laughter",
        shotType: "Emotional Close-Up",
        imageSrc: "/images/cinematic/demoB_03_song_boy_closeup.jpg",
        durationSec: 5.0,
        narration:
          "We had so much to talk about that even our teacher's warnings couldn't stop our little conversations.",
        motion: { scaleFrom: 1.06, scaleTo: 1.0, xFrom: "0.8%", xTo: "-0.8%", yFrom: "0%", yTo: "0%" },
        overlayEffect: "subtleDust",
      },
      {
        id: "b-4",
        label: "04 • Notebooks & Tiffin",
        shotType: "Object Close-Up",
        imageSrc: "/images/cinematic/demoB_04_desk_notebook_closeup.jpg",
        durationSec: 4.8,
        narration:
          "Open notebooks, yellow pencils, and a steel tiffin box — ordinary things that became unforgettable.",
        motion: { scaleFrom: 1.0, scaleTo: 1.08, xFrom: "-1%", xTo: "1%", yFrom: "1%", yTo: "-1%" },
        overlayEffect: "sunlightGlow",
      },
    ],
  },
  demoC: {
    id: "demoC",
    badge: "Demo C • UKG Little Angel Group Dance",
    title: "The Little Angel",
    subtitle: "8-Girl Group Dance • \"Vannathu poochi siragadithu vaanil parakkuthea\"",
    musicMood: "angelStage",
    requiresCurtainOpen: true,
    note: "Includes interactive velvet stage curtains & 3 distinct cinematic shots naturally highlighting Song without glowing rings or arrows. Shot 01 (Wide Group Stage) plays the completed animated H.264 MP4 video clip (8.0s, 1280×720); shots 02 and 03 remain temporary 2.5D animated keyframes until their MP4/WebM clips are added. Dedicated OTS shot is queued once image quota resets.",
    shots: [
      {
        id: "c-1",
        label: "01 • Wide Group Stage",
        shotType: "Wide Establishing",
        imageSrc: "/images/cinematic/demoC_01_wide_stage.jpg",
        videoSrc: "/videos/scenes/demoC_01_wide_stage.mp4",
        durationSec: 8.0,
        narration:
          "You invited me to watch your performance, and I came with my mom. All eight little dancers filled the stage.",
        motion: { scaleFrom: 1.0, scaleTo: 1.02, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "0%" },
        overlayEffect: "stageCurtains",
      },
      {
        id: "c-2",
        label: "02 • Boy & Mom Reaction",
        shotType: "Reaction Shot",
        imageSrc: "/images/cinematic/demoC_02_boy_mom_audience.jpg",
        durationSec: 5.0,
        narration:
          "In the quiet darkened auditorium, a little boy watched beside his mother with wide, amazed eyes.",
        motion: { scaleFrom: 1.04, scaleTo: 1.0, xFrom: "-0.8%", xTo: "0.8%", yFrom: "0%", yTo: "0%" },
        overlayEffect: "subtleDust",
      },
      {
        id: "c-4",
        label: "03 • Close-Up on Song",
        shotType: "Emotional Close-Up",
        imageSrc: "/images/cinematic/demoC_04_song_closeup_stage.jpg",
        durationSec: 5.8,
        narration:
          "There you were, dressed in white, looking like a little angel. Even after all these years, I still remember it.",
        motion: { scaleFrom: 1.02, scaleTo: 1.08, xFrom: "0%", xTo: "0%", yFrom: "0%", yTo: "-0.8%" },
        overlayEffect: "subtleDust",
      },
    ],
  },
};
