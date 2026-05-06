import type { PoseFrame, Landmark, LandmarkName } from '@/types';

const TARGET_LANDMARKS: LandmarkName[] = [
  'nose',
  'left_shoulder',
  'right_shoulder',
  'left_hip',
  'right_hip',
  'left_knee',
  'right_knee',
  'left_ankle',
  'right_ankle',
  'left_wrist',
  'right_wrist',
];

export function normalizePose(raw: any, frameWidth: number, frameHeight: number): PoseFrame | null {
  'worklet';
  if (!raw || !Array.isArray(raw.landmarks)) return null;
  const landmarks: Landmark[] = [];
  for (const name of TARGET_LANDMARKS) {
    const lm = raw.landmarks[name] ?? raw[name];
    if (!lm) continue;
    landmarks.push({
      name,
      x: lm.x ?? 0,
      y: lm.y ?? 0,
      z: lm.z ?? 0,
      visibility: lm.visibility ?? lm.score ?? 0,
    });
  }
  if (landmarks.length < 6) return null;
  return {
    landmarks,
    width: frameWidth,
    height: frameHeight,
    timestamp: Date.now(),
  };
}
