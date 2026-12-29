import type { StoryConfig } from "@/types/story";

export const STORY_CONFIG: StoryConfig = {
  title: "A MEMORY",
  subtitle: "That Never Faded",
  sinceLabel: "Since June 2008",
  recipientName: "Her",
  birthdayDate: "December 31, 2026",
  phase: 5,
  phaseLabel: "Complete Story • June 2008 — December 31, 2026",
  /**
   * Relationship truth: They were close childhood friends, NOT mutual lovers.
   * The boy quietly loved her; Song did not return romantic feelings (and later forgot him).
   * Keep all narration, dialogue, and endings respectful, innocent, and honest.
   */
  /**
   * Male character's real name — leave blank until confirmed.
   * Update ONLY this field (or `CHARACTERS.boy.name`) to personalize the whole film.
   */
  boyRealName: "",
  openingQuotes: [
    "Some stories begin before we even understand what love means...",
    "Some memories never fade, no matter how many years pass.",
    "Let's go back to where it all began.",
  ],
  endingLines: [
    "This was only the beginning...",
    "Some stories are too beautiful to end here.",
  ],
};
