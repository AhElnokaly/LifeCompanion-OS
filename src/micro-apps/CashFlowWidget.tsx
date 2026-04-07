import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { useFinanceStore } from '../store/useFinanceStore';
import { Wallet, TrendingDown, TrendingUp } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

export const CashFlowWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { recalculateTrigger, lastAction } = useFinanceStore();
  const { performanceMode } = useSettingsStore();
  const [flash, setFlash] = useState(false);

  const lite = isLiteMode || performanceMode === 'lite';

  const MONTHLY_BUDGET = 3000; // Example budget

  const logs = useLiveQuery(() => {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    return db.financeLog
      .where('date')
      .aboveOrEqual(startOfMonth.getTime())
      .toArray();
  }, [recalculateTrigger]);

  const expenses = logs?.filter(l => l.type === 'expense').reduce((sum, l) => sum + l.amount, 0) || 0;
  const remaining = MONTHLY_BUDGET - expenses;
  
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - today.getDate() + 1;
  const safeToSpend = remaining / daysLeft;

  const progress = Math.max(0, Math.min((remaining / MONTHLY_BUDGET) * 100, 100));
  const isDanger = progress < 20;

  useEffect(() => {
    if (lastAction === 'expense') {
      setFlash(true);
      const timer = setTimeout(() => setFlash(false), 500);
      return () => clearTimeout(timer);
    }
  }, [recalculateTrigger, lastAction]);

  const containerClass = lite
    ? `p-5 flex flex-col h-full rounded-2xl bg-emerald-900/30 border border-emerald-500/20 ${flash ? 'border-rose-500' : ''}`
    : `p-5 flex flex-col h-full transition-all duration-300 rounded-2xl bg-emerald-900/30 backdrop-blur-xl shadow-lg border border-emerald-500/20 ${
        flash ? 'bg-rose-500/10 shadow-[inset_0_0_30px_rgba(244,63,94,0.2)]' : ''
      }`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Wallet size={16} className={isDanger ? 'text-rose-400' : 'text-emerald-400'} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${isDanger ? 'text-rose-400' : 'text-emerald-400'}`}>
              ${safeToSpend.toFixed(0)}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            /day
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-200 font-semibold flex items-center gap-2">
          <Wallet size={18} className={isDanger ? 'text-rose-400' : 'text-[#38BDF8]'} />
          Cash Flow
        </h3>
        <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-full">
          {daysLeft} days left
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center mb-6">
        <p className="text-sm text-slate-400 mb-1">Safe to Spend Today</p>
        <div className={`text-4xl font-black tracking-tight ${isDanger ? 'text-rose-400' : 'text-emerald-400'}`}>
          ${safeToSpend.toFixed(0)}
        </div>
        <p className="text-xs text-slate-500 mt-2">
          Remaining: ${remaining.toFixed(0)} / ${MONTHLY_BUDGET}
        </p>
      </div>

      {/* Dynamic Progress Bar */}
      <div className="w-full h-3 bg-slate-800/50 rounded-full overflow-hidden relative">
        <div 
          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${
            isDanger ? 'bg-rose-500' : lite ? 'bg-sky-500' : 'bg-gradient-to-r from-[#38BDF8] to-emerald-400'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
