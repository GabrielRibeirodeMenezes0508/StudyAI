import { useCallback, useEffect, useRef, useState } from 'react';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

const MODE_SECONDS: Record<PomodoroMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.36);
    });
  } catch {
    // Web Audio indisponível — ignora silenciosamente
  }
}

export function usePomodoro(onFocusComplete: (minutes: number, subjectId: string | null) => void) {
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [customFocusMinutes, setCustomFocusMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(MODE_SECONDS.focus);
  const [running, setRunning] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [completedCycles, setCompletedCycles] = useState(0);

  const callbackRef = useRef(onFocusComplete);
  callbackRef.current = onFocusComplete;

  const getDurationFor = useCallback(
    (targetMode: PomodoroMode, focusMins = customFocusMinutes) => {
      if (targetMode === 'focus') return focusMins * 60;
      return MODE_SECONDS[targetMode];
    },
    [customFocusMinutes],
  );

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playCompletionChime();
          if (mode === 'focus') {
            setCompletedCycles((c) => c + 1);
            callbackRef.current(customFocusMinutes, selectedSubjectId);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, mode, customFocusMinutes, selectedSubjectId]);

  const switchMode = useCallback(
    (nextMode: PomodoroMode) => {
      setRunning(false);
      setMode(nextMode);
      setSecondsLeft(getDurationFor(nextMode));
    },
    [getDurationFor],
  );

  const applyPreset = useCallback((focusMinutes: number) => {
    setRunning(false);
    setMode('focus');
    setCustomFocusMinutes(focusMinutes);
    setSecondsLeft(focusMinutes * 60);
  }, []);

  const toggleRunning = useCallback(() => {
    setSecondsLeft((s) => (s === 0 ? getDurationFor(mode) : s));
    setRunning((r) => !r);
  }, [getDurationFor, mode]);

  const resetTimer = useCallback(() => {
    setRunning(false);
    setSecondsLeft(getDurationFor(mode));
  }, [getDurationFor, mode]);

  const totalSeconds = getDurationFor(mode);
  const progressPct = totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  return {
    mode,
    customFocusMinutes,
    secondsLeft,
    formattedTime,
    running,
    progressPct,
    completedCycles,
    selectedSubjectId,
    setSelectedSubjectId,
    switchMode,
    applyPreset,
    toggleRunning,
    resetTimer,
  };
}

export type PomodoroController = ReturnType<typeof usePomodoro>;
