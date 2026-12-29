export type CharacterId =
  | "boy"
  | "song"
  | "introGirl"
  | "otherBoy"
  | "bestFriend"
  | "mother"
  | "father"
  | "teacher"
  | "friendsFather"
  | "friendsMother"
  | "studentA"
  | "studentB"
  | "studentC"
  | "studentD";

export type ExpressionType =
  | "neutral"
  | "smiling"
  | "laughing"
  | "shy"
  | "surprised"
  | "sad"
  | "crying"
  | "talking"
  | "determined"
  | "playful"
  | "confused"
  | "pouting";

export type AnimationPose =
  | "idle"
  | "walking"
  | "running"
  | "sitting"
  | "waving"
  | "smiling"
  | "laughing"
  | "crying"
  | "talking"
  | "sharingSnacks"
  | "yogaTree"
  | "yogaLotus"
  | "yogaArmsUp"
  | "dancing"
  | "lookingAround"
  | "surprised"
  | "whisperRight"
  | "whisperLeft"
  | "writing"
  | "passingNotebook"
  | "pointing"
  | "armsCrossed"
  | "lookAwayRight"
  | "lookAwayLeft"
  | "packingBag"
  | "teacherWarning"
  | "monitoring";

export type OutfitVariant =
  | "uniform"
  | "whiteAngelFrock"
  | "annualDayCostume"
  | "colouredDress"
  | "casualHome"
  | "parentSaree"
  | "parentShirt"
  | "teacherSaree"
  | "yogaUniform";

export type AgeStage = "ukg" | "std1" | "std2" | "std3" | "adult";

export interface CharacterConfig {
  id: CharacterId;
  /** Editable real name. Leave empty string for boy until confirmed (never hardcode "Sam"). */
  name: string;
  /** Fallback display label when `name` is empty. */
  displayLabel: string;
  shortLabel: string;
  role: string;
  gender: "boy" | "girl" | "man" | "woman";
  isAdult?: boolean;
  appearance: {
    skinTone: string;
    hairColor: string;
    hairStyle:
      | "shortParted"
      | "curlyShort"
      | "twinBraids"
      | "ponytail"
      | "bobCut"
      | "adultSareeBun"
      | "adultShort"
      | "neatParted";
    ribbonColor?: string;
    shirtColor: string;
    bottomColor: string;
    shoeColor: string;
    accentColor?: string;
    bindiColor?: string;
    glasses?: boolean;
    mustache?: boolean;
  };
  /** Configurable costume options awaiting confirmation from real photos/memories */
  costumes?: {
    whiteAngelFrock?: {
      dressColor: string;
      trimColor: string;
      showWings: boolean;
      showHalo: boolean;
    };
    annualDayCostume?: {
      primaryColor: string;
      secondaryColor: string;
      accentColor: string;
      note: string;
    };
    colouredDress?: {
      primaryColor: string;
      secondaryColor: string;
      pattern: "solid" | "floral" | "ribbon";
      note: string;
    };
  };
  referencePhotoUrl?: string;
}
