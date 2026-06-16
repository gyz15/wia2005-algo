import { create } from 'zustand';
import type { AnimationStep } from '@/shared/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAlgorithmModule = any;

interface PlaybackState {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  steps: AnimationStep<unknown>[];
  generator: Generator<AnimationStep<unknown>> | null;

  setGenerator: (gen: Generator<AnimationStep<unknown>>, total: number) => void;
  play: () => void;
  pause: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  setSpeed: (speed: number) => void;
  reset: () => void;
}

export const usePlayback = create<PlaybackState>((set, get) => ({
  currentStep: 0,
  totalSteps: 0,
  isPlaying: false,
  speed: 500,
  steps: [],
  generator: null,

  setGenerator: (gen, total) => {
    const steps: AnimationStep<unknown>[] = [];
    for (const step of gen) {
      steps.push(step);
    }
    set({ generator: null, steps, totalSteps: total, currentStep: 0, isPlaying: false });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),

  nextStep: () => {
    const { currentStep, totalSteps } = get();
    if (currentStep < totalSteps - 1) {
      set({ currentStep: currentStep + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { currentStep } = get();
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1 });
    }
  },

  goToStep: (step) => set({ currentStep: step }),

  setSpeed: (speed) => set({ speed }),

  reset: () => set({ currentStep: 0, isPlaying: false, steps: [], totalSteps: 0, generator: null }),
}));

interface AlgorithmState {
  activeAlgorithm: AnyAlgorithmModule | null;
  activeInput: unknown;

  setActiveAlgorithm: (algo: AnyAlgorithmModule, input: unknown) => void;
  setInput: (input: unknown) => void;
}

export const useAlgorithm = create<AlgorithmState>((set) => ({
  activeAlgorithm: null,
  activeInput: null,

  setActiveAlgorithm: (algo, input) => set({ activeAlgorithm: algo, activeInput: input }),
  setInput: (input) => set({ activeInput: input }),
}));
