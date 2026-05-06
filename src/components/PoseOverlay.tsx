import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import type { PoseFrame } from '@/types';

interface Props {
  frame: PoseFrame | null;
  containerWidth: number;
  containerHeight: number;
}

function PoseOverlayImpl({ frame, containerWidth, containerHeight }: Props) {
  if (!frame) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { width: containerWidth, height: containerHeight }]}>
      {frame.landmarks.map((lm) => (
        <View
          key={lm.name}
          style={[
            styles.dot,
            {
              left: lm.x * containerWidth - 4,
              top: lm.y * containerHeight - 4,
              opacity: Math.max(0.2, lm.visibility),
            },
          ]}
        />
      ))}
    </View>
  );
}

export const PoseOverlay = memo(PoseOverlayImpl);

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7af',
  },
});
