export type LandmarkName =
  | 'nose'
  | 'left_shoulder'
  | 'right_shoulder'
  | 'left_hip'
  | 'right_hip'
  | 'left_knee'
  | 'right_knee'
  | 'left_ankle'
  | 'right_ankle'
  | 'left_wrist'
  | 'right_wrist';

export interface Landmark {
  name: LandmarkName;
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface PoseFrame {
  landmarks: Landmark[];
  width: number;
  height: number;
  timestamp: number;
}

export interface BodyMetrics {
  estimatedHeightCm: number | null;
  shoulderWidthPx: number | null;
  hipWidthPx: number | null;
  torsoLengthPx: number | null;
  legLengthPx: number | null;
  symmetryScore: number;
  visibilityScore: number;
  framesUsed: number;
}

export interface CapturedSession {
  id: string;
  createdAt: number;
  metrics: BodyMetrics;
  referenceHeightCm: number | null;
  thumbnailUri: string | null;
}
