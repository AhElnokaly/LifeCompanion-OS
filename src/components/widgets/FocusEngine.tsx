import React from 'react';
import { useFocusTimer } from '../../hooks/useFocusTimer';
import { Play, Pause, Square } from 'lucide-react';

// +++ أضيف بناءً على طلبك +++
export function FocusEngine() {
  const { timeLeft, isRunning, mode, activeTaskTitle, toggleTimer, stopTimer, totalTime } = useFocusTimer();

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div
      id="focus-engine"
      className={`bg-indigo-900/30 backdrop-blur-md rounded-2xl border border-indigo-500/20 p-6 flex flex-col items-center justify-center transition-shadow duration-500 h-full ${
        isRunning && mode === 'focus' ? 'shadow-[0_0_15px_#38BDF8]' : ''
      }`}
    >
      {activeTaskTitle && (
        <div className="text-sm text-slate-300 mb-4 text-center truncate w-full px-4">
          Currently Focusing on: <span className="font-semibold text-white">{activeTaskTitle}</span>
        </div>
      )}

      <div className="relative flex items-center justify-center mb-6">
        <svg className="w-40 h-40 transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-700"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`transition-all duration-1000 ease-linear ${
              mode === 'focus' ? 'text-sky-400' : 'text-emerald-400'
            }`}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="font-mono text-4xl font-light text-white tracking-wider">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">
            {mode}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTimer}
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
        </button>
        <button
          onClick={stopTimer}
          className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
        >
          <Square className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
