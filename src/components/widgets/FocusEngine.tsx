// src/components/widgets/FocusEngine.tsx
import React from 'react';
import { useFocusTimer } from '../../hooks/useFocusTimer';
import { Play, Pause, Square } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function FocusEngine() {
  const { timeLeft, isRunning, mode, activeTaskTitle, toggleTimer, stopTimer, totalTime } = useFocusTimer();
  const { t } = useTranslation();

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
      className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col items-center justify-center transition-shadow duration-500 h-full ${
        isRunning && mode === 'focus' ? 'shadow-[0_0_15px_rgba(56,189,248,0.2)] border-blue-200' : ''
      }`}
    >
      {activeTaskTitle && (
        <div className="text-sm text-slate-500 mb-4 text-center truncate w-full px-4">
          {t('widget.work.focusingOn')}: <span className="font-semibold text-slate-800">{activeTaskTitle}</span>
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
            className="text-slate-100"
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
              mode === 'focus' ? 'text-blue-500' : 'text-emerald-500'
            }`}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="font-mono text-4xl font-light text-slate-800 tracking-wider">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">
            {mode === 'focus' ? t('widget.work.focus') : t('widget.work.break')}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTimer}
          className="w-12 h-12 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
        </button>
        <button
          onClick={stopTimer}
          className="w-12 h-12 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors border border-slate-200"
        >
          <Square className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
