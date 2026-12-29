export type QualityLevel = "high" | "balanced" | "low";

export interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
  duration?: number;
  ease?: string;
}

export interface SceneComponentProps {
  isActive: boolean;
  isPlaying: boolean;
  elapsed: number;
  reducedMotion: boolean;
  quality: QualityLevel;
}
