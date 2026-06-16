import { useEffect, useRef } from 'react';
import { usePlayback } from '@/shared/stores';

export function usePlaybackTimer() {
  const intervalRef = useRef<number | null>(null);
  const isPlaying = usePlayback((s) => s.isPlaying);
  const speed = usePlayback((s) => s.speed);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (isPlaying) {
      intervalRef.current = window.setInterval(() => {
        usePlayback.getState().nextStep();
      }, speed);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, speed]);
}
