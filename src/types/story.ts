import type { CharacterId } from "./character";

export type SceneId =
  | "opening"
  | "scene-01"
  | "scene-02"
  | "scene-03"
  | "scene-04"
  | "scene-05"
  | "scene-06"
  | "scene-07"
  | "scene-08"
  | "scene-09"
  | "scene-10"
  | "scene-11"
  | "scene-12"
  | "scene-13"
  | "scene-14"
  | "scene-15"
  | "scene-16"
  | "scene-17"
  | "scene-18"
  | "scene-19"
  | "scene-20"
  | "scene-21"
  | "scene-22"
  | "scene-23"
  | "scene-24"
  | "scene-25"
  | "scene-26"
  | "scene-27"
  | "scene-28"
  | "scene-29"
  | "scene-30"
  | "scene-31"
  | "scene-32"
  | "scene-33"
  | "scene-34"
  | "scene-35"
  | "scene-36"
  | "scene-37"
  | "scene-38"
  | "scene-39"
  | "scene-40"
  | "scene-41"
  | "scene-42";

export type ChapterEra =
  | "Prologue"
  | "UKG • June 2008"
  | "First Standard"
  | "Second Standard"
  | "Third Standard"
  | "Third Standard • Part II"
  | "Fourth Standard"
  | "Fifth Standard"
  | "Sixth Standard"
  | "Seventh Standard"
  | "Eighth Standard"
  | "Ninth Standard"
  | "Tenth Standard"
  | "11th & 12th Standard"
  | "College • UG"
  | "College • 2nd Year"
  | "Present Day"
  | "December 31, 2026";

export type MusicMood =
  | "opening"
  | "firstMeeting"
  | "happyChildhood"
  | "angelStage"
  | "playfulYoga"
  | "emotionalHome"
  | "annualCelebration"
  | "missing"
  | "yearWaiting"
  | "reunion"
  | "corridorChoice"
  | "fatherHelp"
  | "togetherAgain"
  | "classroomPlayful"
  | "bestFriendsList"
  | "monitorPlayful"
  | "peacemaker"
  | "mathsNotebook"
  | "residentialQuarters"
  | "whyDidntCall"
  | "thirdStandardEnding"
  | "unexpectedSeparation"
  | "eveningMoment"
  | "searchingEyes"
  | "lastAnnualDay"
  | "newSchoolWorld"
  | "unforgottenMemories"
  | "yearOfHope"
  | "soCloseYetSoFar"
  | "birthdaySong"
  | "silence";

export interface DialogueLine {
  id: string;
  speaker?: CharacterId | "narrator" | "title";
  speakerLabel?: string;
  text: string;
  startSec: number;
  endSec: number;
  variant?: "narration" | "dialogue" | "whisper" | "titleCard";
}

export interface SceneDefinition {
  id: SceneId;
  order: number;
  sceneNumber: string;
  title: string;
  subtitle: string;
  era: ChapterEra;
  timelineLabel: string;
  durationSec: number;
  musicMood: MusicMood;
  colorGrade: {
    tint: string;
    vignette: number;
    brightness: number;
    saturation: number;
  };
  interactionHint?: string;
  requiresInteraction?: boolean;
  lines: DialogueLine[];
  transitionOut?: string;
}

export interface StoryConfig {
  title: string;
  subtitle: string;
  sinceLabel: string;
  recipientName: string;
  birthdayDate: string;
  phase: number;
  phaseLabel: string;
  openingQuotes: string[];
  endingLines: string[];
  /** Replace this single value once the male friend's name is ready. */
  boyRealName: string;
}
