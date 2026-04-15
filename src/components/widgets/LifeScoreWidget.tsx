import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, Target, BookOpen, Moon, CheckCircle2 } from 'lucide-react';
import { useLifeScore } from '../../hooks/useLifeScore';
import { useTranslation } from '../../store/useTranslation';

export const LifeScoreWidget: React.FC = () => {
  const { score, breakdown } = useLifeScore();
  const { t } = useTranslation();

  const categories = [
    { name: 'Prayers', value: breakdown.prayers, icon: Moon, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
    { name: 'Habits', value: breakdown.habits, icon: CheckCircle2, color: 'text-blue-400', bg: 'bg-blue-500/20' },
    { name: 'Tasks', value: breakdown.tasks, icon: Target, color: 'text-amber-400', bg: 'bg-amber-500/20' },
    { name: 'Quran', value: breakdown.quran, icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  ];

  return (
    <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] rounded-3xl p-6 border border-white/10 shadow-xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      
      <div className="relative z-10 flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Daily Life Score</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black text-white">{score}</span>
            <span className="text-sm font-bold text-slate-500">pts</span>
          </div>
        </div>
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Trophy size={32} className="text-white" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {categories.map((cat, i) => (
          <div key={i} className="flex flex-col items-center justify-center bg-white/5 rounded-2xl p-3 border border-white/5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${cat.bg} ${cat.color}`}>
              <cat.icon size={14} />
            </div>
            <span className="text-lg font-black text-white">{cat.value}</span>
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">{cat.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
