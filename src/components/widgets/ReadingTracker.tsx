// src/components/widgets/ReadingTracker.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db } from '../../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Minus, BookOpen } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function ReadingTracker() {
  const [isQuran, setIsQuran] = useState(false);
  const todayStr = new Date().toISOString().split('T')[0];
  const goal = isQuran ? 20 : 50; // 20 pages Quran or 50 pages general
  const { t } = useTranslation();

  const log = useLiveQuery(
    () => db.readingLogs.where('date').equals(todayStr).first(),
    [todayStr]
  );

  const progress = log ? log.progress : 0;

  const updateProgress = async (delta: number) => {
    const newProgress = Math.max(0, progress + delta);
    if (log && log.id) {
      await db.readingLogs.update(log.id, { progress: newProgress, isQuran });
    } else {
      await db.readingLogs.add({
        date: todayStr,
        progress: newProgress,
        isQuran
      });
    }
  };

  const percentage = Math.min((progress / goal) * 100, 100);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const themeColor = isQuran ? 'text-emerald-500' : 'text-blue-500';
  const themeBg = isQuran ? 'bg-emerald-50' : 'bg-blue-50';
  const themeBorder = isQuran ? 'border-emerald-200' : 'border-blue-200';
  const themeText = isQuran ? 'text-emerald-600' : 'text-blue-600';

  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center h-full transition-colors duration-500 ${isQuran ? 'shadow-[0_0_20px_rgba(52,211,153,0.05)] border-emerald-100' : ''}`}>
      <div className="flex justify-between w-full items-center mb-4">
        <h2 className="text-sm font-medium text-slate-500 flex items-center gap-2">
          <BookOpen className="w-4 h-4" /> {isQuran ? t('widget.reading.quranMode') : t('widget.reading.general')}
        </h2>
        
        {/* Toggle Switch */}
        <button 
          onClick={() => setIsQuran(!isQuran)}
          className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${isQuran ? 'bg-emerald-400' : 'bg-slate-300'}`}
        >
          <motion.div 
            className="w-4 h-4 bg-white rounded-full absolute top-0.5"
            animate={{ left: isQuran ? '22px' : '2px' }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </button>
      </div>

      <div className="relative flex items-center justify-center flex-1 w-full">
        <svg className="w-32 h-32 transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-100"
          />
          <motion.circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={themeColor}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-2xl font-bold text-slate-800">{progress}</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">/ {goal} pgs</span>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-4">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => updateProgress(-1)}
          className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${themeBg} ${themeBorder} ${themeText} hover:bg-slate-100`}
        >
          <Minus className="w-4 h-4" />
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => updateProgress(1)}
          className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${themeBg} ${themeBorder} ${themeText} hover:bg-slate-100`}
        >
          <Plus className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
}
