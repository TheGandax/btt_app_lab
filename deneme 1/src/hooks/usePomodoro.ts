import { useCallback, useEffect, useRef, useState } from 'react';

export const POMODORO_DURATION_SECONDS = 25 * 60;

export function formatPomodoroTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * 25-minute Pomodoro countdown hook using wall-clock target timestamps
 * to prevent drift while running.
 */
export function usePomodoro(initialSeconds: number = POMODORO_DURATION_SECONDS) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const targetEndTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      targetEndTimeRef.current = null;
      return;
    }

    targetEndTimeRef.current = Date.now() + secondsLeft * 1000;

    const intervalId = setInterval(() => {
      if (targetEndTimeRef.current === null) return;

      const remaining = Math.max(
        0,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000)
      );

      setSecondsLeft(remaining);

      if (remaining === 0) {
        setIsRunning(false);
        targetEndTimeRef.current = null;
      }
    }, 250);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  const start = useCallback(() => {
    setSecondsLeft((prev) => (prev === 0 ? initialSeconds : prev));
    setIsRunning(true);
  }, [initialSeconds]);

  const pause = useCallback(() => {
    if (targetEndTimeRef.current !== null) {
      const remaining = Math.max(
        0,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
    }
    setIsRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    targetEndTimeRef.current = null;
    setIsRunning(false);
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  const elapsedSeconds = Math.max(0, initialSeconds - secondsLeft);
  const progress = initialSeconds > 0 ? elapsedSeconds / initialSeconds : 0;

  return {
    secondsLeft,
    elapsedSeconds,
    isRunning,
    isCompleted: secondsLeft === 0,
    progress: Math.min(1, Math.max(0, progress)),
    formattedTime: formatPomodoroTime(secondsLeft),
    start,
    pause,
    toggle,
    reset,
  };
}
