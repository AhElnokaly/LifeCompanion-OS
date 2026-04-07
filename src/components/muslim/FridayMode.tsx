import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Droplets, Wind, BookOpen, Heart, MapPin, Clock } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';

const FRIDAY_TASKS = [
  { id: 'ghusl', title: 'Ghusl', icon: Droplets },
  { id: 'perfume', title: 'Perfume', icon: Wind },
  { id: 'kahf', title: 'Surah Al-Kahf', icon: BookOpen },
  { id: 'earlyMosque', title: 'Early to Mosque', icon: MapPin },
  { id: 'duaa', title: 'Duaa Hour', icon: Clock },
];

export const FridayMode: React.FC = () => {
  const today = new Date();
  const isFriday = today.getDay() === 5;
  const dateStr = today.toISOString().split('T')[0];

  const log = useLiveQuery(() => db.muslimFriday.where('date').equals(dateStr).first());

  if (!isFriday) return null;

  const handleToggleTask = async (taskId: string) => {
    if (log) {
      await db.muslimFriday.update(log.id!, { [taskId]: !(log as any)[taskId] });
    } else {
      await db.muslimFriday.add({
        date: dateStr,
        ghusl: false,
        perfume: false,
        kahf: false,
        salawatCount: 0,
        earlyMosque: false,
        duaa: false,
        [taskId]: true
      });
    }
  };

  const handleAddSalawat = async () => {
    if (log) {
      await db.muslimFriday.update(log.id!, { salawatCount: log.salawatCount + 1 });
    } else {
      await db.muslimFriday.add({
        date: dateStr,
        ghusl: false,
        perfume: false,
        kahf: false,
        salawatCount: 1,
        earlyMosque: false,
        duaa: false,
      });
    }
  };

  const salawatCount = log?.salawatCount || 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden mb-6"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
            <Sparkles size={24} className="text-[#FFD700]" />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-tighter">Blessed Friday</h3>
            <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest">Sunnah Checklist</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {FRIDAY_TASKS.map(task => {
            const isDone = log ? (log as any)[task.id] : false;
            return (
              <button
                key={task.id}
                onClick={() => handleToggleTask(task.id)}
                className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${
                  isDone ? 'bg-white/20 border border-white/30' : 'bg-black/10 border border-transparent hover:bg-black/20'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDone ? 'bg-[#FFD700] text-emerald-900' : 'bg-white/10 text-white/50'}`}>
                  <task.icon size={14} />
                </div>
                <span className={`text-xs font-bold uppercase tracking-wider ${isDone ? 'text-white' : 'text-white/70'}`}>
                  {task.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Salawat Counter */}
        <div className="bg-black/10 rounded-3xl p-4 flex items-center justify-between border border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-500/20 text-rose-300 rounded-xl flex items-center justify-center">
              <Heart size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-tight">Salawat</h4>
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Upon the Prophet ﷺ</p>
            </div>
          </div>
          <button 
            onClick={handleAddSalawat}
            className="flex items-center gap-3 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-2xl transition-colors"
          >
            <span className="text-2xl font-black text-[#FFD700]">{salawatCount}</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Tap</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
