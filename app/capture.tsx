import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission, useFrameProcessor } from 'react-native-vision-camera';
// Pose plugin loaded lazily so the project still type-checks without the native build.
// import { usePosePlugin } from 'vision-camera-mediapipe-pose';
import { metricsFromFrames } from '@/lib/measurements';
import { normalizePose } from '@/lib/poseFrameProcessor';
import { PoseOverlay } from '@/components/PoseOverlay';
import { useSessionStore } from '@/store/sessionStore';
import type { PoseFrame } from '@/types';

const SCREEN = Dimensions.get('window');

export default function CaptureScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const capturing = useSessionStore((s) => s.capturing);
  const startCapture = useSessionStore((s) => s.startCapture);
  const pushFrame = useSessionStore((s) => s.pushFrame);
  const stopCapture = useSessionStore((s) => s.stopCapture);
  const saveSession = useSessionStore((s) => s.saveSession);
  const referenceHeightCm = useSessionStore((s) => s.referenceHeightCm);
  const [latestFrame, setLatestFrame] = useState<PoseFrame | null>(null);
  const lastTimestamp = useRef(0);

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission, requestPermission]);

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    // const raw = posePlugin.detect(frame);
    const raw = (globalThis as any).__pose_stub?.(frame) ?? null;
    if (!raw) return;
    const normalized = normalizePose(raw, frame.width, frame.height);
    if (!normalized) return;
    if (normalized.timestamp - lastTimestamp.current < 33) return;
    lastTimestamp.current = normalized.timestamp;
    pushFrame(normalized);
    setLatestFrame(normalized);
  }, [pushFrame]);

  const finish = () => {
    const frames = stopCapture();
    if (!frames.length) {
      Alert.alert('No frames', 'No usable pose frames captured.');
      return;
    }
    const metrics = metricsFromFrames(frames, referenceHeightCm);
    saveSession({
      id: `${Date.now()}`,
      createdAt: Date.now(),
      metrics,
      referenceHeightCm,
      thumbnailUri: null,
    });
    router.back();
  };

  if (!device) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>No back camera available.</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Camera permission required.</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive
        frameProcessor={frameProcessor}
        pixelFormat="yuv"
      />
      <PoseOverlay frame={latestFrame} containerWidth={SCREEN.width} containerHeight={SCREEN.height} />
      <View style={styles.bottom}>
        {!capturing ? (
          <Pressable style={styles.capture} onPress={startCapture}>
            <Text style={styles.captureText}>Start</Text>
          </Pressable>
        ) : (
          <Pressable style={[styles.capture, styles.stopBtn]} onPress={finish}>
            <Text style={styles.captureText}>Finish</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' },
  fallbackText: { color: '#aaa' },
  bottom: { position: 'absolute', bottom: 40, left: 0, right: 0, alignItems: 'center' },
  capture: { backgroundColor: '#7af', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 32 },
  stopBtn: { backgroundColor: '#f77' },
  captureText: { color: '#000', fontSize: 16, fontWeight: '700' },
});
