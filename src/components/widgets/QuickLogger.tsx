// src/components/widgets/QuickLogger.tsx
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { db } from '../../core/db';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { Minus, Plus, Delete } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function QuickLogger() {
  const [amount, setAmount] = useState('0');
  const [category, setCategory] = useState('General');
  const triggerFinanceUpdate = useEcosystemStore((state) => state.triggerFinanceUpdate);
  const { t } = useTranslation();

  const handlePadClick = (val: string) => {
    setAmount((prev) => {
      if (prev === '0' && val !== '.') return val;
      if (val === '.' && prev.includes('.')) return prev;
      // Limit to 2 decimal places
      if (prev.includes('.') && prev.split('.')[1].length >= 2) return prev;
      return prev + val;
    });
  };

  const handleDelete = () => {
    setAmount((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const handleSubmit = async (type: 'expense' | 'income' | 'savings') => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    await db.financeLog.add({
      amount: numAmount,
      type,
      category,
      date: Date.now(),
    });

    setAmount('0');
    triggerFinanceUpdate();
  };

  const padKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800">{t('widget.finance.quickLog')}</h2>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
        >
          <option value="General">{t('widget.reading.general')}</option>
          <option value="Food">{t('widget.finance.food')}</option>
          <option value="Transport">{t('widget.finance.transport')}</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">{t('widget.finance.bills')}</option>
        </select>
      </div>

      <div className="bg-slate-50 rounded-xl p-4 mb-4 flex justify-end items-center border border-slate-200 h-16">
        <span className="text-3xl font-mono text-slate-800 tracking-wider">{amount}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {padKeys.map((key) => (
          <motion.button
            key={key}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePadClick(key)}
            className="bg-slate-50 hover:bg-slate-100 rounded-xl py-3 text-lg font-medium text-slate-700 transition-colors border border-slate-100"
          >
            {key}
          </motion.button>
        ))}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleDelete}
          className="bg-slate-50 hover:bg-slate-100 rounded-xl py-3 flex items-center justify-center text-slate-400 transition-colors border border-slate-100"
        >
          <Delete className="w-5 h-5" />
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-auto">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSubmit('expense')}
          className="flex items-center justify-center gap-2 bg-rose-50 text-rose-600 hover:bg-rose-100 py-3 rounded-xl font-medium transition-colors border border-rose-100"
        >
          <Minus className="w-4 h-4" /> {t('widget.finance.expense')}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSubmit('savings')} // Using savings as income/save
          className="flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 py-3 rounded-xl font-medium transition-colors border border-emerald-100"
        >
          <Plus className="w-4 h-4" /> {t('widget.finance.save')}
        </motion.button>
      </div>
    </div>
  );
}
