import { STORY_CONFIG } from "./story";

/**
 * Editable Phase 2 details and placeholders.
 * No real names, dates, or private details are invented here — replace values
 * once confirmed.
 */
export const PHASE_TWO_CONFIG = {
  /** Uses the same centralized configurable name as Phase 1. */
  get boyDisplayName(): string {
    return STORY_CONFIG.boyRealName || "[Boy's Name]";
  },

  /** Scene 15 — Class Monitor's notebook placeholder talking student entries (never includes the boy). */
  monitorTalkingList: [
    { name: "Student A (placeholder)", count: 2, note: "Talking during Maths" },
    { name: "Student B (placeholder)", count: 1, note: "Whispering in back row" },
    { name: "Student C (placeholder)", count: 1, note: "Passing a note" },
  ],

  /** Scene 17 — Pending clarification note for exact Maths notebook exchange sequence. */
  mathsExchangeStatus: "configurable" as const,
  mathsExchangeNote:
    "Exact sequence of notebook borrowing and returning is pending clarification.",

  /** Scene 18 — Birthday poster placeholders (never invent actual sister's name or date). */
  birthdayPoster: {
    sisterName: "[Sister's Name]",
    birthdayDate: "[Birthday Date]",
    heading: "Happy Birthday",
    subtext: "Wishing you smiles & happiness!",
  },

  /** Editable suggested dialogue across Phase 2 */
  dialogue: {
    monitorWarning: "Don't talk! I'll write your name.",
    peacemakerSong: "Tell her I'm not talking to her.",
    peacemakerOtherGirl: "Tell her I'm not talking to her either.",
    peacemakerBoy: "Why can't you both just talk to each other?",
    quartersTellBoy:
      "I came to your quarters. My dad showed me your house. I even saw your sister's birthday poster.",
    quartersReplySong:
      "Why didn't you call me? If you had called me, we could have played together!",
  },

  /** Scene 20 ending title lines */
  ending: {
    title: "End of Third Standard",
    subtitle: "And then, another academic year began...",
    continuation: "To be continued...",
  },
};
