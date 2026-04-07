import React, { useEffect, useState } from 'react';
import { db } from '../core/db';
import { useMindStore } from '../store/useMindStore';
import { Smile } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

export const MoodTracker: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { reflectionTrigger } = useMindStore();
  const { performanceMode } = useSettingsStore();
  const [pulse, setPulse] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  const lite = isLiteMode || performanceMode === 'lite';

  const moods = [
    { value: 1, emoji: '😫', color: 'text-rose-500', bg: 'bg-rose-500/20' },
    { value: 2, emoji: '😕', color: 'text-orange-400', bg: 'bg-orange-400/20' },
    { value: 3, emoji: '😐', color: 'text-amber-400', bg: 'bg-amber-400/20' },
    { value: 4, emoji: '🙂', color: 'text-lime-400', bg: 'bg-lime-400/20' },
    { value: 5, emoji: '😁', color: 'text-emerald-400', bg: 'bg-emerald-400/20' },
  ];

  useEffect(() => {
    if (reflectionTrigger > 0) {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [reflectionTrigger]);

  const handleMoodSelect = async (value: number) => {
    setSelectedMood(value);
    if (navigator.vibrate) navigator.vibrate(50);

    try {
      await db.userLogs.add({
        date: new Date().toISOString(),
        action: `mood_logged_${value}`,
      });
    } catch (error) {
      console.error('Failed to log mood:', error);
    }
  };

  const containerClass = lite
    ? `p-5 flex flex-col h-full justify-center rounded-2xl bg-violet-900/30 border ${pulse ? 'border-sky-500' : 'border-violet-500/20'}`
    : `p-5 flex flex-col h-full justify-center transition-all duration-1000 rounded-2xl bg-violet-900/30 backdrop-blur-xl shadow-lg ${
        pulse ? 'shadow-[inset_0_0_40px_rgba(56,189,248,0.2)] border border-[#38BDF8]/30' : 'border border-violet-500/20'
      }`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Smile size={16} className={pulse ? "text-[#38BDF8] animate-pulse" : "text-amber-400"} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${pulse ? 'text-[#38BDF8]' : 'text-slate-300'}`}>
              {selectedMood ? moods.find(m => m.value === selectedMood)?.emoji : '---'}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Mood
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="text-center mb-6">
        <h3 className={`font-semibold transition-colors duration-500 ${pulse ? 'text-[#38BDF8]' : 'text-slate-200'}`}>
          {pulse ? 'May your prayers be answered. How do you feel right now?' : 'How are you feeling?'}
        </h3>
      </div>

      <div className="flex justify-between items-center px-2">
        {moods.map((mood) => (
          <button
            key={mood.value}
            onClick={() => handleMoodSelect(mood.value)}
            className={`text-3xl transition-all duration-300 hover:scale-125 ${
              selectedMood === mood.value 
                ? `scale-125 ${!lite ? 'drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]' : ''}` 
                : selectedMood !== null ? 'opacity-40 grayscale' : 'opacity-100'
            }`}
          >
            {mood.emoji}
          </button>
        ))}
      </div>
    </div>
  );
};
