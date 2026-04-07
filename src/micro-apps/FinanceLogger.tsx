import React, { useState } from 'react';
import { db } from '../core/db';
import { useFinanceStore } from '../store/useFinanceStore';
import { Plus, Minus, PiggyBank, Receipt, ShoppingCart, Car, DollarSign } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

export const FinanceLogger: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const { triggerRecalculate, setLastAction } = useFinanceStore();
  const { performanceMode } = useSettingsStore();

  const lite = isLiteMode || performanceMode === 'lite';

  const categories = [
    { name: 'Food', icon: ShoppingCart },
    { name: 'Transport', icon: Car },
    { name: 'Bills', icon: Receipt },
    { name: 'Savings', icon: PiggyBank },
  ];

  const handleLog = async (type: 'expense' | 'income' | 'savings') => {
    if (!amount || isNaN(Number(amount))) return;

    try {
      await db.financeLog.add({
        amount: Number(amount),
        type,
        category: type === 'savings' ? 'Savings' : category,
        date: Date.now(),
      });
      
      if (navigator.vibrate) navigator.vibrate(50);
      
      setAmount('');
      setLastAction(type);
      triggerRecalculate();
    } catch (error) {
      console.error('Failed to log transaction:', error);
    }
  };

  const containerClass = lite
    ? "p-5 flex flex-col h-full justify-between rounded-2xl bg-teal-900/30 border border-teal-500/20"
    : "p-5 flex flex-col h-full justify-between bg-teal-900/30 backdrop-blur-xl rounded-2xl shadow-lg border border-teal-500/20";

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <DollarSign size={16} className="text-emerald-400" />
            <div className="text-lg font-mono font-bold tracking-tighter text-slate-300">
              Log
            </div>
          </div>
          <button
            onClick={() => {
              const el = document.getElementById('widget-finance-logger');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              lite ? 'bg-emerald-500 text-white' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
            }`}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div>
        <h3 className="text-slate-200 font-semibold mb-4">Quick Logger</h3>
        
        <div className={`flex items-center rounded-xl p-2 mb-4 border transition-colors ${
          lite ? 'bg-slate-700 border-slate-600 focus-within:border-sky-500' : 'bg-slate-800/50 border-slate-700/50 focus-within:border-[#38BDF8]'
        }`}>
          <span className="text-slate-400 pl-2">$</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full bg-transparent text-2xl font-bold text-white outline-none px-2 py-1 placeholder-slate-600"
          />
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = category === cat.name;
            const btnClass = lite
              ? `flex flex-col items-center justify-center p-2 rounded-xl transition-all ${isSelected ? 'bg-sky-900/50 text-sky-400 border border-sky-500/50' : 'bg-slate-700 text-slate-400 border border-transparent hover:bg-slate-600'}`
              : `flex flex-col items-center justify-center p-2 rounded-xl transition-all ${isSelected ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50' : 'bg-slate-800/40 text-slate-400 border border-transparent hover:bg-slate-800/80'}`;
            return (
              <button
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className={btnClass}
              >
                <Icon size={18} className="mb-1" />
                <span className="text-[10px] font-medium">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => handleLog('expense')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-colors ${
            lite ? 'bg-rose-900/50 text-rose-400 border border-rose-500/50 hover:bg-rose-800/50' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20'
          }`}
        >
          <Minus size={18} /> Expense
        </button>
        <button
          onClick={() => handleLog(category === 'Savings' ? 'savings' : 'income')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-colors ${
            lite ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-800/50' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
          }`}
        >
          <Plus size={18} /> {category === 'Savings' ? 'Save' : 'Income'}
        </button>
      </div>
    </div>
  );
};
