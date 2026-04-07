import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sun, Moon, CheckCircle2, Play } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';

const DHIKR_LIST = [
  { id: 'morning', title: 'Morning Dhikr', icon: Sun, color: 'text-amber-500', bg: 'bg-amber-50', total: 33 },
  { id: 'evening', title: 'Evening Dhikr', icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50', total: 33 },
  { id: 'post_prayer', title: 'Post-Prayer', icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50', total: 99 },
];

export const DhikrTracker: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const logs = useLiveQuery(() => db.muslimDhikr.where('date').equals(today).toArray()) || [];
  const [activeDhikr, setActiveDhikr] = useState<string | null>(null);

  const handleTap = async (dhikrId: string, total: number) => {
    // Trigger haptic feedback if available
    if (navigator.vibrate) navigator.vibrate(50);

    const existing = logs.find(l => l.type === dhikrId);
    if (existing) {
      const newProgress = Math.min(existing.progress + 1, total);
      await db.muslimDhikr.update(existing.id!, {
        progress: newProgress,
        isCompleted: newProgress >= total
      });
    } else {
      await db.muslimDhikr.add({
        date: today,
        type: dhikrId,
        progress: 1,
        total,
        isCompleted: false
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2 px-2">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Daily Dhikr</h3>
        <div className="h-px flex-1 mx-4 bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-3">
        {DHIKR_LIST.map((dhikr, i) => {
          const log = logs.find(l => l.type === dhikr.id);
          const progress = log?.progress || 0;
          const isCompleted = log?.isCompleted || false;
          const percentage = (progress / dhikr.total) * 100;

          return (
            <motion.div 
              key={dhikr.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-5 rounded-[2.5rem] border transition-all relative overflow-hidden ${
                isCompleted ? 'bg-[#1B5E20]/5 border-[#1B5E20]/20' : 'bg-white border-slate-100'
              }`}
            >
              {/* Progress Background */}
              <div 
                className="absolute top-0 left-0 h-full bg-slate-50/50 transition-all duration-300 ease-out"
                style={{ width: `${percentage}%` }}
              />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${dhikr.bg} ${dhikr.color}`}>
                    <dhikr.icon size={22} />
                  </div>
                  <div>
                    <h4 className={`text-sm font-black uppercase tracking-tight ${isCompleted ? 'text-[#1B5E20]' : 'text-slate-800'}`}>
                      {dhikr.title}
                    </h4>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-lg font-black">{progress}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">/ {dhikr.total}</span>
                    </div>
                  </div>
                </div>

                {isCompleted ? (
                  <div className="w-12 h-12 rounded-full bg-[#1B5E20] text-white flex items-center justify-center shadow-lg">
                    <CheckCircle2 size={24} />
                  </div>
                ) : (
                  <button
                    onClick={() => handleTap(dhikr.id, dhikr.total)}
                    className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 hover:bg-[#1B5E20] hover:text-white flex items-center justify-center transition-all active:scale-90 shadow-sm"
                  >
                    <Play size={20} className="ml-1" />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
