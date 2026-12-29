/**
 * Verified local asset manifest for SONG — The Story of Us.
 *
 * Every URL in `verifiedAssets` points to an actual local file under `/public/`
 * downloaded from CC0 public-domain sources (Poly Haven, AmbientCG).
 * Zero unverified or invented external URLs are permitted.
 *
 * Rigged stylized human character GLBs are listed as `pending` until provided
 * under `/public/models/characters/`. The `GLBCharacter` loader automatically
 * activates real rigged skeletal + morph-target playback the moment a file is
 * placed at its `expectedPath` and `status` is flipped to `"available"`.
 */

export interface VerifiedPBRAsset {
  id: string;
  source: "Poly Haven (CC0)" | "AmbientCG (CC0)" | "Generated Local PBR";
  colorPath: string;
  normalPath?: string;
  roughnessPath?: string;
  aoPath?: string;
}

export interface CharacterGLBEntry {
  id: string;
  role: string;
  expectedPath: string;
  status: "available" | "pending";
  requiredMorphTargets: string[];
  requiredClips: string[];
  polyBudget: string;
  recommendedSource: string;
}

export const HDRI_ASSETS = {
  daySky: "/hdri/day_sky_1k.hdr", // Poly Haven: kloofendal_48d_partly_cloudy_puresky (CC0)
};

export const PBR_MATERIALS: Record<string, VerifiedPBRAsset> = {
  woodTeak: {
    id: "Wood051",
    source: "AmbientCG (CC0)",
    colorPath: "/textures/pbr/wood_teak/color.jpg",
    normalPath: "/textures/pbr/wood_teak/normal.jpg",
    roughnessPath: "/textures/pbr/wood_teak/roughness.jpg",
  },
  plasterWall: {
    id: "Plaster001",
    source: "AmbientCG (CC0)",
    colorPath: "/textures/pbr/plaster_wall/color.jpg",
    normalPath: "/textures/pbr/plaster_wall/normal.jpg",
    roughnessPath: "/textures/pbr/plaster_wall/roughness.jpg",
  },
  pavingStones: {
    id: "PavingStones092",
    source: "AmbientCG (CC0)",
    colorPath: "/textures/pbr/paving_stones/color.jpg",
    normalPath: "/textures/pbr/paving_stones/normal.jpg",
    roughnessPath: "/textures/pbr/paving_stones/roughness.jpg",
    aoPath: "/textures/pbr/paving_stones/ao.jpg",
  },
  grass: {
    id: "Grass004",
    source: "AmbientCG (CC0)",
    colorPath: "/textures/pbr/grass/color.jpg",
    normalPath: "/textures/pbr/grass/normal.jpg",
    roughnessPath: "/textures/pbr/grass/roughness.jpg",
    aoPath: "/textures/pbr/grass/ao.jpg",
  },
  tilesFloor: {
    id: "Tiles074",
    source: "AmbientCG (CC0)",
    colorPath: "/textures/pbr/tiles_floor/color.jpg",
    normalPath: "/textures/pbr/tiles_floor/normal.jpg",
    roughnessPath: "/textures/pbr/tiles_floor/roughness.jpg",
  },
  stoneFountain: {
    id: "Concrete034",
    source: "AmbientCG (CC0)",
    colorPath: "/textures/pbr/stone_fountain/color.jpg",
    normalPath: "/textures/pbr/stone_fountain/normal.jpg",
    roughnessPath: "/textures/pbr/stone_fountain/roughness.jpg",
  },
};

export const CHARACTER_GLB_MANIFEST: CharacterGLBEntry[] = [
  {
    id: "boy",
    role: "Protagonist (UKG → Third Standard)",
    expectedPath: "/models/characters/boy_std3.glb",
    status: "pending",
    requiredMorphTargets: ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmile", "browInnerUp", "mouthSad"],
    requiredClips: ["Idle", "Walk", "Run", "Sit", "Talk", "Laugh", "Cry", "Wave", "Write"],
    polyBudget: "12k–24k tris (LOD0), 4k–8k tris (LOD1)",
    recommendedSource: "Blender custom sculpt + Mixamo rig / licensed Sketchfab stylized child GLB",
  },
  {
    id: "song",
    role: "Birthday protagonist (Uniform, White Angel Frock, Coloured Dress)",
    expectedPath: "/models/characters/song_std3.glb",
    status: "pending",
    requiredMorphTargets: ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmile", "mouthOpen", "browUp"],
    requiredClips: ["Idle", "Walk", "Sit", "Talk", "Laugh", "DanceGroup", "Wave", "Write"],
    polyBudget: "14k–28k tris (LOD0), 4k–8k tris (LOD1)",
    recommendedSource: "Blender custom sculpt + Mixamo rig / licensed Sketchfab stylized child GLB",
  },
  {
    id: "introGirl",
    role: "Benchmate on the boy's anatomical left",
    expectedPath: "/models/characters/friend_girl_std3.glb",
    status: "pending",
    requiredMorphTargets: ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmile", "mouthFrown"],
    requiredClips: ["Idle", "Sit", "Talk", "Laugh", "Write"],
    polyBudget: "10k–20k tris",
    recommendedSource: "Blender custom sculpt + Mixamo rig / licensed Sketchfab stylized child GLB",
  },
  {
    id: "teacher",
    role: "Primary school teacher (saree + red ruler)",
    expectedPath: "/models/characters/teacher.glb",
    status: "pending",
    requiredMorphTargets: ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmile"],
    requiredClips: ["Idle", "Walk", "Talk", "PointWarning"],
    polyBudget: "12k–22k tris",
    recommendedSource: "Blender / Mixamo adult rig with saree clothing mesh",
  },
  {
    id: "students_crowd",
    role: "Supporting classroom & campus students (maroon micro-check & khaki)",
    expectedPath: "/models/characters/student_crowd_lod1.glb",
    status: "pending",
    requiredMorphTargets: ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmile"],
    requiredClips: ["SitIdle", "Write", "Read", "Talk", "Walk", "Clap"],
    polyBudget: "3k–6k tris per instance",
    recommendedSource: "Shared rigged base mesh with texture/hair/height variants",
  },
];
