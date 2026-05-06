import type { BodyMetrics, Landmark, LandmarkName, PoseFrame } from '@/types';

const MIN_VISIBILITY = 0.6;
const REQUIRED: LandmarkName[] = [
  'left_shoulder',
  'right_shoulder',
  'left_hip',
  'right_hip',
  'left_ankle',
  'right_ankle',
];

export function findLandmark(frame: PoseFrame, name: LandmarkName): Landmark | null {
  const lm = frame.landmarks.find((l) => l.name === name);
  if (!lm || lm.visibility < MIN_VISIBILITY) return null;
  return lm;
}

export function frameVisibility(frame: PoseFrame): number {
  const required = REQUIRED.map((n) => findLandmark(frame, n));
  if (required.some((r) => r === null)) return 0;
  const sum = required.reduce((acc, lm) => acc + (lm?.visibility ?? 0), 0);
  return sum / required.length;
}

function distance(a: Landmark, b: Landmark): number {
  const dx = (a.x - b.x);
  const dy = (a.y - b.y);
  return Math.sqrt(dx * dx + dy * dy);
}

function avg(nums: number[]): number {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function metricsFromFrames(frames: PoseFrame[], referenceHeightCm: number | null): BodyMetrics {
  const usable = frames.filter((f) => frameVisibility(f) >= MIN_VISIBILITY);
  if (!usable.length) {
    return {
      estimatedHeightCm: null,
      shoulderWidthPx: null,
      hipWidthPx: null,
      torsoLengthPx: null,
      legLengthPx: null,
      symmetryScore: 0,
      visibilityScore: 0,
      framesUsed: 0,
    };
  }

  const shoulderWidths: number[] = [];
  const hipWidths: number[] = [];
  const torsoLens: number[] = [];
  const legLens: number[] = [];
  const symmetries: number[] = [];

  for (const f of usable) {
    const ls = findLandmark(f, 'left_shoulder');
    const rs = findLandmark(f, 'right_shoulder');
    const lh = findLandmark(f, 'left_hip');
    const rh = findLandmark(f, 'right_hip');
    const la = findLandmark(f, 'left_ankle');
    const ra = findLandmark(f, 'right_ankle');
    if (!ls || !rs || !lh || !rh || !la || !ra) continue;

    shoulderWidths.push(distance(ls, rs) * f.width);
    hipWidths.push(distance(lh, rh) * f.width);

    const shoulderMid = midpoint(ls, rs);
    const hipMid = midpoint(lh, rh);
    const ankleMid = midpoint(la, ra);

    torsoLens.push(yDistance(shoulderMid, hipMid) * f.height);
    legLens.push(yDistance(hipMid, ankleMid) * f.height);

    symmetries.push(symmetryScore(ls, rs, lh, rh));
  }

  const totalHeightPx = avg(torsoLens) + avg(legLens) + headOffsetPx(usable);
  const estimatedHeightCm =
    referenceHeightCm && totalHeightPx > 0
      ? referenceHeightCm
      : totalHeightPx > 0
        ? pxToCmGuess(totalHeightPx)
        : null;

  return {
    estimatedHeightCm,
    shoulderWidthPx: avg(shoulderWidths),
    hipWidthPx: avg(hipWidths),
    torsoLengthPx: avg(torsoLens),
    legLengthPx: avg(legLens),
    symmetryScore: avg(symmetries),
    visibilityScore: avg(usable.map(frameVisibility)),
    framesUsed: usable.length,
  };
}

function midpoint(a: Landmark, b: Landmark): { x: number; y: number } {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function yDistance(a: { y: number }, b: { y: number }): number {
  return Math.abs(a.y - b.y);
}

function symmetryScore(ls: Landmark, rs: Landmark, lh: Landmark, rh: Landmark): number {
  const shoulderTilt = Math.abs(ls.y - rs.y);
  const hipTilt = Math.abs(lh.y - rh.y);
  return Math.max(0, 1 - (shoulderTilt + hipTilt) * 4);
}

function headOffsetPx(frames: PoseFrame[]): number {
  const heads = frames
    .map((f) => {
      const nose = findLandmark(f, 'nose');
      const ls = findLandmark(f, 'left_shoulder');
      const rs = findLandmark(f, 'right_shoulder');
      if (!nose || !ls || !rs) return null;
      return yDistance(nose, midpoint(ls, rs)) * f.height;
    })
    .filter((n): n is number => n !== null);
  return avg(heads);
}

function pxToCmGuess(px: number): number {
  return Math.round(px * 0.18);
}
