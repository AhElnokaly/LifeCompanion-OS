import React, { useState } from 'react';
import { motion } from 'motion/react';
import { db } from '../../core/db';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { Minus, Plus, Delete } from 'lucide-react';

// +++ أضيف بناءً على طلبك +++
export function QuickLogger() {
  const [amount, setAmount] = useState('0');
  const [category, setCategory] = useState('General');
  const triggerFinanceUpdate = useEcosystemStore((state) => state.triggerFinanceUpdate);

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
    <div className="bg-teal-900/30 backdrop-blur-md rounded-2xl border border-teal-500/20 p-5 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-white">Quick Log</h2>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-black/20 border border-white/5 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500/50"
        >
          <option value="General">General</option>
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
        </select>
      </div>

      <div className="bg-black/20 rounded-xl p-4 mb-4 flex justify-end items-center border border-white/5 h-16">
        <span className="text-3xl font-mono text-white tracking-wider">{amount}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {padKeys.map((key) => (
          <motion.button
            key={key}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePadClick(key)}
            className="bg-white/5 hover:bg-white/10 rounded-xl py-3 text-lg font-medium text-slate-200 transition-colors"
          >
            {key}
          </motion.button>
        ))}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleDelete}
          className="bg-white/5 hover:bg-white/10 rounded-xl py-3 flex items-center justify-center text-slate-400 transition-colors"
        >
          <Delete className="w-5 h-5" />
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-auto">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSubmit('expense')}
          className="flex items-center justify-center gap-2 bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 py-3 rounded-xl font-medium transition-colors border border-rose-500/20"
        >
          <Minus className="w-4 h-4" /> Expense
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSubmit('savings')} // Using savings as income/save
          className="flex items-center justify-center gap-2 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 py-3 rounded-xl font-medium transition-colors border border-emerald-500/20"
        >
          <Plus className="w-4 h-4" /> Save
        </motion.button>
      </div>
    </div>
  );
}
