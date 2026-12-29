/**
 * Centralized population & performance configuration for Phase 1.
 * Adjust counts here to tune crowd density on desktop or mobile.
 */
export const CROWD_CONFIG = {
  /** Total students seated in the primary classroom (including the 4 main friends). Range: 25–35. */
  classroomStudentCount: 30,
  /** Total little girls performing in the UKG Angel group dance (including Song). Range: 6–10. */
  angelGroupDancerCount: 8,
  /** Total performers in the 1st standard Annual Day group dance (including Song). */
  annualDayDancerCount: 8,
  /** Supporting students populating the school campus & corridor scenes. */
  campusStudentCount: 16,
  /** Parents and children seated in the auditorium audience. */
  audienceCount: 44,
  /**
   * Provisional supporting dancer costumes until confirmed with actual photos.
   * UKG supporting dancers wear coordinated white frocks alongside Song.
   */
  angelSupportingCostume: {
    dressColor: "#f7f5f0",
    trimColor: "#dfd2b5",
    showWings: true,
    showHalo: false,
  },
  annualDaySupportingCostume: {
    primaryColor: "#b8543d",
    secondaryColor: "#e2b24e",
    accentColor: "#2f6b60",
  },
};

export const UNIFORM_PALETTE = {
  shirtBase: "#6d1f28",
  shirtCheckDark: "#191011",
  shirtCheckMid: "#4a141b",
  bottomKhaki: "#c9b389",
  bottomBeigeDark: "#b39a6f",
  beltBrown: "#3b2416",
  sockWhite: "#f2efe8",
  shoeBlack: "#1e1a18",
};
