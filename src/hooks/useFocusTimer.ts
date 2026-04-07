import { useState, useEffect, useCallback } from 'react';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';

export function useFocusTimer() {
  const { activeTaskId, activeTaskTitle, setBreakTime } = useEcosystemStore();
  
  // +++ أضيف بناءً على طلبك +++
  const settings = useLiveQuery(() => db.userSettings.get('widget_focus-engine'));
  const focusDuration = (settings?.value?.workDuration || 25) * 60;
  const breakDuration = (settings?.value?.shortBreak || 5) * 60;

  const [timeLeft, setTimeLeft] = useState(focusDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');

  // Update timeLeft if settings change and timer is not running
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(mode === 'focus' ? focusDuration : breakDuration);
    }
  }, [focusDuration, breakDuration, mode, isRunning]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      if (mode === 'focus') {
        setMode('break');
        setTimeLeft(breakDuration);
        setBreakTime(true); // +++ أضيف بناءً على طلبك +++
        if (!settings?.value?.autoStartBreaks) setIsRunning(false);
      } else {
        setMode('focus');
        setTimeLeft(focusDuration);
        setBreakTime(false);
        setIsRunning(false); // Stop after break
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, mode, setBreakTime, focusDuration, breakDuration, settings?.value?.autoStartBreaks]);

  // Reset timer when a new task is selected
  useEffect(() => {
    if (activeTaskId) {
      setMode('focus');
      setTimeLeft(focusDuration);
      setIsRunning(false);
      setBreakTime(false);
    }
  }, [activeTaskId, setBreakTime, focusDuration]);

  const toggleTimer = useCallback(() => setIsRunning((prev) => !prev), []);
  const stopTimer = useCallback(() => {
    setIsRunning(false);
    setMode('focus');
    setTimeLeft(focusDuration);
    setBreakTime(false);
  }, [setBreakTime, focusDuration]);

  return {
    timeLeft,
    isRunning,
    mode,
    activeTaskTitle,
    toggleTimer,
    stopTimer,
    totalTime: mode === 'focus' ? focusDuration : breakDuration // Added for progress bar calculation
  };
}
