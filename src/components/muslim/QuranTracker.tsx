import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Plus, Minus, Target } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';

export const QuranTracker: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const log = useLiveQuery(() => db.muslimQuran.where('date').equals(today).first());
  
  const [pagesRead, setPagesRead] = useState(0);
  const dailyGoal = 10; // Default goal, could be fetched from settings

  // Sync local state with DB
  React.useEffect(() => {
    if (log) {
      setPagesRead(log.pagesRead);
    }
  }, [log]);

  const handleUpdatePages = async (delta: number) => {
    const newPages = Math.max(0, pagesRead + delta);
    setPagesRead(newPages);

    if (log) {
      await db.muslimQuran.update(log.id!, { pagesRead: newPages });
    } else {
      await db.muslimQuran.add({
        date: today,
        pagesRead: newPages,
        dailyGoal
      });
    }
  };

  const progress = Math.min((pagesRead / dailyGoal) * 100, 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2 px-2">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Quran Reading</h3>
        <div className="h-px flex-1 mx-4 bg-slate-200" />
      </div>

      <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute -right-6 -bottom-6 opacity-5">
          <BookOpen size={120} />
        </div>

        <div className="relative z-10 flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#1B5E20]/10 text-[#1B5E20] rounded-2xl flex items-center justify-center">
              <BookOpen size={24} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-tight text-slate-800">Daily Goal</h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{dailyGoal} Pages</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            <button 
              onClick={() => handleUpdatePages(-1)}
              className="w-8 h-8 rounded-xl bg-white text-slate-400 hover:text-slate-600 shadow-sm flex items-center justify-center transition-colors"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-black text-lg text-slate-800">{pagesRead}</span>
            <button 
              onClick={() => handleUpdatePages(1)}
              className="w-8 h-8 rounded-xl bg-[#1B5E20] text-white shadow-sm flex items-center justify-center transition-colors hover:bg-[#154a19]"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-[#1B5E20]">Progress</span>
            <span className="text-slate-400">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-[#1B5E20]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
