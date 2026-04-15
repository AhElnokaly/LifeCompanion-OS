import React, { useState } from 'react';
import { db } from '../core/db';
import { useFinanceStore } from '../store/useFinanceStore';
import { Plus, Minus, PiggyBank, Receipt, ShoppingCart, Car, DollarSign } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const FinanceLogger: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const { triggerRecalculate, setLastAction } = useFinanceStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();

  const lite = isLiteMode || performanceMode === 'lite';

  const categories = [
    { name: 'Food', icon: ShoppingCart, labelKey: 'widget.finance.food' },
    { name: 'Transport', icon: Car, labelKey: 'widget.finance.transport' },
    { name: 'Bills', icon: Receipt, labelKey: 'widget.finance.bills' },
    { name: 'Savings', icon: PiggyBank, labelKey: 'widget.finance.savings' },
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

  const containerClass = "p-5 flex flex-col h-full justify-between relative overflow-hidden transition-all duration-500 bg-white border border-slate-100 rounded-2xl shadow-sm";

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <DollarSign size={16} className="text-emerald-500" />
            <div className="text-lg font-mono font-bold tracking-tighter text-slate-800">
              {t('widget.finance.log')}
            </div>
          </div>
          <button
            onClick={() => {
              const el = document.getElementById('widget-finance-logger');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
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
        <h3 className="text-slate-800 font-semibold mb-4">{t('widget.finance.quickLog')}</h3>
        
        <div className="flex items-center rounded-xl p-2 mb-4 border transition-colors bg-slate-50 border-slate-200 focus-within:border-emerald-500">
          <span className="text-slate-400 pl-2">$</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full bg-transparent text-2xl font-bold text-slate-800 outline-none px-2 py-1 placeholder-slate-300"
          />
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = category === cat.name;
            const btnClass = `flex flex-col items-center justify-center p-2 rounded-xl transition-all ${isSelected ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50 hover:border-slate-200'}`;
            return (
              <button
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className={btnClass}
              >
                <Icon size={18} className="mb-1" />
                <span className="text-[10px] font-medium">{t(cat.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => handleLog('expense')}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-colors bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100"
        >
          <Minus size={18} /> {t('widget.finance.expense')}
        </button>
        <button
          onClick={() => handleLog(category === 'Savings' ? 'savings' : 'income')}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-colors bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100"
        >
          <Plus size={18} /> {category === 'Savings' ? t('widget.finance.save') : t('widget.finance.income')}
        </button>
      </div>
    </div>
  );
};
