import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { useFinanceStore } from '../store/useFinanceStore';
import { Wallet, TrendingDown, TrendingUp } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const CashFlowWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { recalculateTrigger, lastAction } = useFinanceStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();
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

  const containerClass = `p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500 bg-white border rounded-2xl shadow-sm ${
    flash ? 'border-rose-300 bg-rose-50' : 'border-slate-100'
  }`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Wallet size={16} className={isDanger ? 'text-rose-500' : 'text-emerald-500'} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${isDanger ? 'text-rose-600' : 'text-emerald-600'}`}>
              ${safeToSpend.toFixed(0)}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {t('widget.cashflow.perDay')}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 font-semibold flex items-center gap-2">
          <Wallet size={18} className={isDanger ? 'text-rose-500' : 'text-blue-500'} />
          {t('widget.cashflow.title')}
        </h3>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
          {daysLeft} {t('widget.cashflow.daysLeft')}
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center mb-6">
        <p className="text-sm text-slate-500 mb-1">{t('widget.cashflow.safeToSpend')}</p>
        <div className={`text-4xl font-black tracking-tight ${isDanger ? 'text-rose-600' : 'text-emerald-600'}`}>
          ${safeToSpend.toFixed(0)}
        </div>
        <p className="text-xs text-slate-400 mt-2 font-medium">
          {t('widget.cashflow.remaining')}: ${remaining.toFixed(0)} / ${MONTHLY_BUDGET}
        </p>
      </div>

      {/* Dynamic Progress Bar */}
      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden relative">
        <div 
          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${
            isDanger ? 'bg-rose-500' : 'bg-gradient-to-r from-blue-400 to-emerald-400'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
