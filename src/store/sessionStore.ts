import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CapturedSession, PoseFrame } from '@/types';

interface SessionState {
  sessions: CapturedSession[];
  liveFrames: PoseFrame[];
  capturing: boolean;
  referenceHeightCm: number | null;
  setReferenceHeight: (cm: number | null) => void;
  startCapture: () => void;
  pushFrame: (frame: PoseFrame) => void;
  stopCapture: () => PoseFrame[];
  saveSession: (s: CapturedSession) => void;
  reset: () => void;
}

const FRAME_BUFFER_MAX = 60;

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: [],
      liveFrames: [],
      capturing: false,
      referenceHeightCm: null,
      setReferenceHeight: (referenceHeightCm) => set({ referenceHeightCm }),
      startCapture: () => set({ capturing: true, liveFrames: [] }),
      pushFrame: (frame) => {
        if (!get().capturing) return;
        set((s) => {
          const next = [...s.liveFrames, frame];
          if (next.length > FRAME_BUFFER_MAX) next.shift();
          return { liveFrames: next };
        });
      },
      stopCapture: () => {
        const frames = get().liveFrames;
        set({ capturing: false });
        return frames;
      },
      saveSession: (s) => set((state) => ({ sessions: [s, ...state.sessions] })),
      reset: () => set({ liveFrames: [], capturing: false }),
    }),
    {
      name: 'body-measure-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ sessions: s.sessions, referenceHeightCm: s.referenceHeightCm }),
    }
  )
);
