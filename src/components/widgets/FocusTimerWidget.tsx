import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

export const FocusTimerWidget: React.FC = () => {
  const { t } = useTranslation();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (mode === 'focus') {
        setMode('break');
        setTimeLeft(5 * 60);
      } else {
        setMode('focus');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsActive(!isActive);
  };

  const resetTimer = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsActive(false);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-3xl p-5 flex flex-col justify-between aspect-square border border-indigo-500/20 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform">
      <div className="absolute -bottom-6 -right-6 opacity-10">
        <Timer size={100} className="text-indigo-400" />
      </div>
      
      <div className="flex justify-between items-start relative z-10">
        <div className="flex items-center gap-2">
          <Timer size={16} className="text-indigo-400" />
          <span className="text-sm font-bold text-white">
            {mode === 'focus' ? 'Focus Mode' : 'Break Time'}
          </span>
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center flex-1">
        <div className="text-4xl font-black text-white tracking-tighter tabular-nums">
          {formatTime(timeLeft)}
        </div>
        
        <div className="flex items-center gap-3 mt-4">
          <button 
            onClick={toggleTimer}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors shadow-lg ${
              isActive ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30' : 'bg-indigo-500 text-white hover:bg-indigo-600'
            }`}
          >
            {isActive ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-1" />}
          </button>
          <button 
            onClick={resetTimer}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 transition-colors"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
