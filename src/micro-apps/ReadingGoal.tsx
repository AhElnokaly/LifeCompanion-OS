import React, { useState, useEffect } from 'react';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Plus, Minus } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const ReadingGoal: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const [isQuran, setIsQuran] = useState(false);
  const [amount, setAmount] = useState(0);
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();

  const lite = isLiteMode || performanceMode === 'lite';

  const GOAL = isQuran ? 20 : 50; // 20 pages for Quran, 50 for general reading
  const label = isQuran ? t('widget.reading.quranPages') : t('widget.reading.pagesRead');

  // Fetch today's reading events
  const readingEvents = useLiveQuery(
    () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      return db.globalEvents
        .where('sourceApp')
        .equals(isQuran ? 'quran-reading' : 'general-reading')
        .filter(event => event.startTime >= today.getTime())
        .toArray();
    },
    [isQuran]
  );

  useEffect(() => {
    const total = readingEvents?.reduce((sum, event) => {
      const match = event.title.match(/(-?\d+)/);
      return match ? sum + parseInt(match[1], 10) : sum;
    }, 0) || 0;
    setAmount(total);
  }, [readingEvents]);

  const handleLog = async (pages: number) => {
    if (navigator.vibrate) navigator.vibrate(50);
    
    try {
      await db.globalEvents.add({
        title: `Read ${pages} pages`,
        startTime: Date.now(),
        sourceApp: isQuran ? 'quran-reading' : 'general-reading',
        isCompleted: true,
        priority: 1
      });
    } catch (error) {
      console.error("Failed to log reading:", error);
    }
  };

  const progress = Math.min((amount / GOAL) * 100, 100);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const containerClass = "p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500 bg-white border border-slate-100 rounded-2xl shadow-sm";

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className={isQuran ? "text-emerald-500" : "text-blue-500"} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${isQuran ? 'text-emerald-600' : 'text-blue-600'}`}>
              {amount}/{GOAL}
            </div>
          </div>
          <button
            onClick={() => handleLog(5)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isQuran ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
            }`}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-800 font-semibold flex items-center gap-2">
          <BookOpen size={18} className={isQuran ? 'text-emerald-500' : 'text-blue-500'} />
          {label}
        </h3>
        
        {/* Toggle Quran Mode */}
        <button 
          onClick={() => setIsQuran(!isQuran)}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
            isQuran ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          {isQuran ? t('widget.reading.quranMode') : t('widget.reading.general')}
        </button>
      </div>

      <div className="flex-1 flex items-center justify-between">
        {/* Progress Ring */}
        <div className="relative flex items-center justify-center w-28 h-28">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-slate-100"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-1000 ease-out ${isQuran ? 'text-emerald-500' : 'text-blue-500'}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-black text-slate-800">{amount}</span>
            <span className="text-[10px] text-slate-400">/ {GOAL}</span>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => handleLog(5)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              isQuran 
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100' 
                : 'bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100'
            }`}
          >
            <Plus size={20} />
            <span className="text-xs font-bold ml-1">5</span>
          </button>
          <button
            onClick={() => handleLog(-5)}
            disabled={amount < 5}
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-colors border bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Minus size={20} />
            <span className="text-xs font-bold ml-1">5</span>
          </button>
        </div>
      </div>
    </div>
  );
};
