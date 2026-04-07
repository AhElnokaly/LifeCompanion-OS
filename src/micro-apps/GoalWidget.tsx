import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { useFinanceStore } from '../store/useFinanceStore';
import { Target, Sparkles } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

export const GoalWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { recalculateTrigger, lastAction } = useFinanceStore();
  const { performanceMode } = useSettingsStore();
  const [celebrate, setCelebrate] = useState(false);

  const lite = isLiteMode || performanceMode === 'lite';

  const GOAL_AMOUNT = 5000; // Example goal
  const GOAL_NAME = "Emergency Fund";

  const logs = useLiveQuery(() => {
    return db.financeLog
      .where('type')
      .equals('savings')
      .toArray();
  }, [recalculateTrigger]);

  const savedAmount = logs?.reduce((sum, l) => sum + l.amount, 0) || 0;
  const progress = Math.min((savedAmount / GOAL_AMOUNT) * 100, 100);

  useEffect(() => {
    if (lastAction === 'savings') {
      setCelebrate(true);
      const timer = setTimeout(() => setCelebrate(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [recalculateTrigger, lastAction]);

  const containerClass = lite
    ? `p-5 flex flex-col h-full rounded-2xl bg-cyan-900/30 border border-cyan-500/20 relative overflow-hidden ${celebrate ? 'border-emerald-500' : ''}`
    : `p-5 flex flex-col h-full transition-all duration-500 rounded-2xl bg-cyan-900/30 backdrop-blur-xl shadow-lg border border-cyan-500/20 relative overflow-hidden ${
        celebrate ? 'shadow-[inset_0_0_50px_rgba(52,211,153,0.3)]' : ''
      }`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Target size={16} className="text-emerald-400" />
            <div className="text-lg font-mono font-bold tracking-tighter text-emerald-400">
              {progress.toFixed(0)}%
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Goal
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      {/* Celebration Particles */}
      {celebrate && !lite && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0">
          <Sparkles size={100} className="text-emerald-400 animate-ping opacity-50" />
        </div>
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-slate-200 font-semibold flex items-center gap-2">
            <Target size={18} className="text-emerald-400" />
            {GOAL_NAME}
          </h3>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
            {progress.toFixed(1)}%
          </span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center mb-6">
          <div className="text-3xl font-black tracking-tight text-white">
            ${savedAmount.toFixed(0)}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            of ${GOAL_AMOUNT} goal
          </p>
        </div>

        {/* S-Curve Style Progress (Simplified as a sleek bar with a glowing dot) */}
        <div className="w-full h-2 bg-slate-800/50 rounded-full relative mt-auto">
          <div 
            className="absolute top-0 left-0 h-full bg-emerald-400 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          >
            {!lite && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(52,211,153,1)]" />}
          </div>
        </div>
      </div>
    </div>
  );
};
