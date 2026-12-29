/**
 * Configurable Phase 3 settings & editable story details (Scenes 21–28).
 * Nothing unconfirmed is invented here:
 *  - International school uniform remains a configurable placeholder.
 *  - Scene 24 Annual Day conversation avoids inventing confessions/promises.
 *  - Scene 25 new school has no invented real name or location.
 *  - Scenes 26–27 father mentions stay gentle and non-specific.
 *  - Scene 28 strictly preserves the missed encounter (never shows Song inside the car).
 */
export const PHASE_THREE_CONFIG = {
  internationalSchoolUniform: {
    status: "configurable" as const,
    description: "Provisional clean light-blue & white collared shirt with navy/grey bottoms until the official international school uniform is confirmed.",
    shirtColor: "#dce8f2",
    bottomColor: "#3a4557",
  },
  newSchoolFifthStd: {
    status: "configurable" as const,
    displayLabel: "A Different School",
    note: "Actual name and location of the boy's fifth-standard school are intentionally left unspecified.",
  },
  dialogue: {
    s21Song: "I've joined the international school here.",
    s21Boy: "Oh... okay.",
    s23Boy: "Hi!",
    s23Song: "Hi!",
    // Configurable placeholder — do NOT invent confessions, promises, or romantic lines
    s24AnnualDayNote:
      "Exact conversation from the fourth-standard annual day is pending confirmation. Keep dialogue editable.",
    s24OptionalLineBoy: "",
    s24OptionalLineSong: "",
    // Optional configurable indirect father conversation lines (Scenes 26 & 27)
    s26FatherMention: "",
    s27FatherMention: "",
    // Scene 28 climax
    s28Father: "Look, she is going in that car with her father.",
    s28FinalSubtitle: "So close... yet so far.",
  },
  ending: {
    line1: "Years passed. Memories remained.",
    line2: "To be continued...",
  },
  eveningMemories: [
    "Monday • Golden light by the entrance pillars — a five-minute smile before the van horn.",
    "Wednesday • Sharing a quick story about class before running back toward the gate.",
    "Friday • Warm breeze across the hedges — a quiet wave and 'See you Monday!'",
  ],
};
