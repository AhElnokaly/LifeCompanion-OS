import React from 'react';
import { motion } from 'motion/react';
import { Utensils, Clock, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';

const FASTING_TYPES = [
  { id: 'monday_thursday', title: 'Mon/Thu', desc: 'Sunnah Fasting' },
  { id: 'white_days', title: 'White Days', desc: '13, 14, 15 Hijri' },
  { id: 'custom', title: 'Custom', desc: 'Voluntary Fasting' },
];

export const FastingTracker: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const logs = useLiveQuery(() => db.muslimFasting.where('date').equals(today).toArray()) || [];

  const handleToggleFast = async (typeId: string) => {
    const existing = logs.find(l => l.type === typeId);
    if (existing) {
      await db.muslimFasting.delete(existing.id!);
    } else {
      await db.muslimFasting.add({
        date: today,
        type: typeId,
        status: 'planned'
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2 px-2">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Fasting Tracker</h3>
        <div className="h-px flex-1 mx-4 bg-slate-200" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {FASTING_TYPES.map((fast, i) => {
          const isPlanned = logs.some(l => l.type === fast.id);
          
          return (
            <motion.button
              key={fast.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => handleToggleFast(fast.id)}
              className={`p-4 rounded-3xl border flex flex-col items-center justify-center text-center transition-all ${
                isPlanned 
                  ? 'bg-[#1B5E20] border-[#1B5E20] text-white shadow-lg' 
                  : 'bg-white border-slate-100 text-slate-600 hover:border-[#1B5E20]/30'
              }`}
            >
              <Utensils size={20} className={`mb-2 ${isPlanned ? 'text-[#FFD700]' : 'text-slate-400'}`} />
              <span className="text-[10px] font-black uppercase tracking-widest leading-tight">{fast.title}</span>
              <span className={`text-[8px] font-bold uppercase tracking-widest mt-1 ${isPlanned ? 'text-white/70' : 'text-slate-400'}`}>
                {fast.desc}
              </span>
            </motion.button>
          );
        })}
      </div>

      {logs.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-[2rem] p-5 text-white shadow-lg flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Clock size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-widest">Iftar Countdown</h4>
              <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest">Maghrib at 18:30</p>
            </div>
          </div>
          <div className="text-2xl font-black tracking-tighter">
            04:15
          </div>
        </motion.div>
      )}
    </div>
  );
};
