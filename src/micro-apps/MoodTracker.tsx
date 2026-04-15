import React, { useEffect, useState } from 'react';
import { db } from '../core/db';
import { useMindStore } from '../store/useMindStore';
import { Smile } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const MoodTracker: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { reflectionTrigger } = useMindStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();
  const [pulse, setPulse] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  const lite = isLiteMode || performanceMode === 'lite';

  const moods = [
    { value: 1, emoji: '😫', color: 'text-rose-500', bg: 'bg-rose-50' },
    { value: 2, emoji: '😕', color: 'text-orange-500', bg: 'bg-orange-50' },
    { value: 3, emoji: '😐', color: 'text-amber-500', bg: 'bg-amber-50' },
    { value: 4, emoji: '🙂', color: 'text-lime-500', bg: 'bg-lime-50' },
    { value: 5, emoji: '😁', color: 'text-emerald-500', bg: 'bg-emerald-50' },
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

  const containerClass = `p-5 flex flex-col h-full justify-center relative overflow-hidden transition-all duration-500 bg-white border rounded-2xl shadow-sm ${
    pulse ? 'border-blue-300 bg-blue-50' : 'border-slate-100'
  }`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Smile size={16} className={pulse ? "text-blue-500 animate-pulse" : "text-amber-500"} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${pulse ? 'text-blue-600' : 'text-slate-800'}`}>
              {selectedMood ? moods.find(m => m.value === selectedMood)?.emoji : '---'}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {t('widget.mood.title')}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="text-center mb-6">
        <h3 className={`font-semibold transition-colors duration-500 ${pulse ? 'text-blue-600' : 'text-slate-800'}`}>
          {pulse ? t('widget.mood.prayerPrompt') : t('widget.mood.prompt')}
        </h3>
      </div>

      <div className="flex justify-between items-center px-2">
        {moods.map((mood) => (
          <button
            key={mood.value}
            onClick={() => handleMoodSelect(mood.value)}
            className={`text-3xl transition-all duration-300 hover:scale-125 ${
              selectedMood === mood.value 
                ? `scale-125 ${!lite ? 'drop-shadow-md' : ''}` 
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
