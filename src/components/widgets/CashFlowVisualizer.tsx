// src/components/widgets/CashFlowVisualizer.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { db } from '../../core/db';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function CashFlowVisualizer() {
  const financeUpdateTrigger = useEcosystemStore((state) => state.financeUpdateTrigger);
  const [spent, setSpent] = useState(0);
  const dailyBudget = 500; // Example fixed budget
  const { t } = useTranslation();

  useEffect(() => {
    const fetchTodayExpenses = async () => {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const expenses = await db.financeLog
        .where('date')
        .between(startOfDay.getTime(), endOfDay.getTime())
        .filter((log) => log.type === 'expense')
        .toArray();

      const totalSpent = expenses.reduce((sum, log) => sum + log.amount, 0);
      setSpent(totalSpent);
    };

    fetchTodayExpenses();
  }, [financeUpdateTrigger]);

  const remaining = Math.max(dailyBudget - spent, 0);
  const progress = Math.min((spent / dailyBudget) * 100, 100);
  const isOverBudget = spent >= dailyBudget;

  const radius = 70;
  const circumference = Math.PI * radius; // Semi-circle
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col items-center justify-center h-full relative overflow-hidden">
      <h2 className="text-sm font-medium text-slate-500 mb-6 absolute top-5 left-6">{t('widget.cashflow.safeToSpend')}</h2>
      
      <div className="relative flex items-end justify-center w-full mt-8">
        <svg className="w-48 h-24" viewBox="0 0 160 80">
          {/* Background Arc */}
          <path
            d="M 10 80 A 70 70 0 0 1 150 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            className="text-slate-100"
          />
          {/* Progress Arc */}
          <motion.path
            d="M 10 80 A 70 70 0 0 1 150 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - strokeDashoffset }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={isOverBudget ? 'text-rose-500' : 'text-emerald-500'}
            style={{ filter: isOverBudget ? 'drop-shadow(0px 0px 8px rgba(244, 63, 94, 0.4))' : 'drop-shadow(0px 0px 8px rgba(16, 185, 129, 0.4))' }}
          />
        </svg>
        
        <div className="absolute bottom-0 flex flex-col items-center translate-y-2">
          <motion.span 
            key={remaining}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-4xl font-bold tracking-tight font-mono ${isOverBudget ? 'text-rose-500' : 'text-slate-800'}`}
          >
            ${remaining.toFixed(0)}
          </motion.span>
          <span className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
            {t('widget.goal.of')} ${dailyBudget}
          </span>
        </div>
      </div>
    </div>
  );
}
