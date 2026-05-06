# expo-vision-body-measure

Expo + TypeScript POC: Real-time body-measurement pipeline with VisionCamera and MediaPipe pose detection.

## Stack

- `react-native-vision-camera` v4 with frame processors
- `react-native-worklets-core` for off-thread pose normalization
- MediaPipe Pose landmarks (11 target points: nose, shoulders, hips, knees, ankles, wrists)
- Zustand for live frame buffer + persisted sessions
- Expo dev-client (managed-with-native-deps workflow)

## Pipeline

```
VisionCamera frame -> worklet frame processor
  -> MediaPipe pose plugin -> raw landmarks
  -> normalizePose() (worklet) -> PoseFrame
  -> 30 fps throttle (33ms) -> sessionStore.pushFrame()
  -> on Finish: metricsFromFrames(frames, referenceHeightCm)
    -> shoulder/hip width, torso/leg length, symmetry score, visibility score
    -> estimated height (cm) calibrated by reference, else proportional guess
```

## Why this design

- **Frame processor in worklet** keeps pose inference off JS thread = sustained 30+fps preview
- **Visibility gate** (>= 0.6 per landmark, 6 required) + **symmetry score** prevent garbage frames from skewing metrics
- **Buffered 60-frame rolling window** averages noise across capture
- **Reference-height calibration** is the path to real cm; without it, `pxToCmGuess` returns a coarse proportional estimate (clearly marked as such)
- **PoseOverlay memoized** - only re-renders when frame ref changes

## Setup

```bash
npm install
npx expo prebuild
npx expo run:ios   # or run:android
```

`vision-camera-mediapipe-pose` plugin is wired in `app.json`. Replace the `__pose_stub` indirection in `app/capture.tsx` with the plugin's actual `usePosePlugin()` hook once installed natively.

## Files

- `src/lib/poseFrameProcessor.ts` - worklet that normalizes raw plugin output into `PoseFrame`
- `src/lib/measurements.ts` - pure-function metrics derivation (testable)
- `src/store/sessionStore.ts` - frame buffer + session history
- `app/capture.tsx` - camera + frame processor + capture controls
