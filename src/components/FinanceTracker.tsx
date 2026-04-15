// src/components/FinanceTracker.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, TrendingUp, TrendingDown, Plus, MoreVertical, CreditCard, DollarSign, PieChart, ArrowUpRight, ArrowDownRight, Target, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { HubWidgetSection } from './HubWidgetSection';
import { useTranslation } from '../store/useTranslation';

export const FinanceTracker: React.FC = () => {
  const logs = useLiveQuery(() => db.finance_transactions.filter(t => t.deleted_at === null).toArray()) || [];
  const settings = useLiveQuery(() => db.finance_settings.toCollection().first());
  const { t } = useTranslation();

  // Initialize settings if they don't exist
  useEffect(() => {
    const initSettings = async () => {
      const count = await db.finance_settings.count();
      if (count === 0) {
        await db.finance_settings.add({
          currency: 'EGP',
          nisab_gold_grams: 85,
          gold_price_per_gram: 4000, // Example default
          zakat_percentage: 2.5,
          budget: JSON.stringify({ total: 10000 }),
          widget_enabled: 1
        });
      }
    };
    initSettings();
  }, []);

  const totals = logs.reduce((acc, log) => {
    if (log.type === 'income') acc.income += log.amount;
    else if (log.type === 'expense') acc.expense += log.amount;
    else if (log.type === 'savings') acc.savings += log.amount;
    return acc;
  }, { income: 0, expense: 0, savings: 0 });

  const balance = totals.income - totals.expense;
  const recentTransactions = [...logs].sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime()).slice(0, 10);

  const chartData = [
    { name: t('finance.income'), value: totals.income, color: '#10B981' },
    { name: t('finance.expense'), value: totals.expense, color: '#EF4444' },
    { name: t('finance.savings'), value: totals.savings, color: '#3B82F6' },
  ].filter(d => d.value > 0);

  // Zakat Calculation
  const nisabThreshold = (settings?.nisab_gold_grams || 85) * (settings?.gold_price_per_gram || 0);
  const isZakatEligible = balance >= nisabThreshold && nisabThreshold > 0;
  const zakatDue = isZakatEligible ? balance * ((settings?.zakat_percentage || 2.5) / 100) : 0;

  // Budget Calculation
  let totalBudget = 0;
  try {
    const budgetObj = JSON.parse(settings?.budget || '{"total": 0}');
    totalBudget = budgetObj.total || 0;
  } catch (e) {
    totalBudget = 0;
  }

  const budgetUsedPct = totalBudget > 0 ? Math.min((totals.expense / totalBudget) * 100, 100) : 0;
  const budgetColor = budgetUsedPct < 70 ? 'bg-emerald-500' : budgetUsedPct < 90 ? 'bg-yellow-500' : 'bg-rose-500';

  return (
    <div className="flex flex-col flex-1 overflow-hidden p-6 bg-[#F8FAFC]">
      {/* Premium Balance Card */}
      <div className="bg-[#0F172A] rounded-[3rem] p-8 text-white mb-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 -mr-20 -mt-20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/10 -ml-20 -mb-20 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-10">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t('finance.totalBalance')}</p>
              <h2 className="text-5xl font-black tracking-tighter mt-2">{settings?.currency || '$'}{balance.toLocaleString()}</h2>
            </div>
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/10">
              <CreditCard size={28} className="text-blue-400" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-3xl backdrop-blur-md border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <ArrowUpRight size={14} className="text-emerald-400" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('finance.income')}</span>
              </div>
              <p className="text-xl font-black text-emerald-400">{settings?.currency || '$'}{totals.income.toLocaleString()}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-3xl backdrop-blur-md border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-rose-500/20 rounded-lg flex items-center justify-center">
                  <ArrowDownRight size={14} className="text-rose-400" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('finance.expense')}</span>
              </div>
              <p className="text-xl font-black text-rose-400">{settings?.currency || '$'}{totals.expense.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto space-y-8 pb-24 scrollbar-hide">
        
        {/* Smart Budget Gauge */}
        {totalBudget > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Monthly Budget</h3>
              <div className="h-px flex-1 mx-4 bg-slate-100" />
            </div>
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Spent</p>
                  <h4 className="text-2xl font-black text-slate-800">{settings?.currency || '$'}{totals.expense.toLocaleString()} <span className="text-sm text-slate-400 font-medium">/ {totalBudget.toLocaleString()}</span></h4>
                </div>
                <span className={`text-xl font-black ${budgetUsedPct < 70 ? 'text-emerald-500' : budgetUsedPct < 90 ? 'text-yellow-500' : 'text-rose-500'}`}>
                  {Math.round(budgetUsedPct)}%
                </span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${budgetUsedPct}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${budgetColor}`} 
                />
              </div>
            </div>
          </section>
        )}

        {/* Zakat Calculator */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Zakat Calculator</h3>
            <div className="h-px flex-1 mx-4 bg-slate-100" />
          </div>
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-[2.5rem] border border-indigo-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <Target size={24} />
              </div>
              <div>
                <h4 className="text-sm font-black text-indigo-900 uppercase tracking-tight">Zakat Status</h4>
                <p className="text-[10px] font-bold text-indigo-600/70 uppercase tracking-widest mt-0.5">Nisab: {settings?.currency || '$'}{nisabThreshold.toLocaleString()}</p>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-4 border border-indigo-50">
              {isZakatEligible ? (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estimated Zakat Due</p>
                    <p className="text-2xl font-black text-indigo-600">{settings?.currency || '$'}{zakatDue.toLocaleString()}</p>
                  </div>
                  <button className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-colors">
                    Pay Now
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-slate-500">
                  <ShieldCheck size={20} className="text-emerald-500" />
                  <p className="text-xs font-bold">Balance is below Nisab threshold. No Zakat due yet.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Analytics Section */}
        {chartData.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('finance.analytics')}</h3>
              <div className="h-px flex-1 mx-4 bg-slate-100" />
            </div>
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center">
              <div className="w-1/2 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={chartData}
                      innerRadius={40}
                      outerRadius={55}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </RePieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-3">
                {chartData.map((d, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-[10px] font-black text-slate-500 uppercase">{d.name}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-800">{settings?.currency || '$'}{d.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Transactions Section */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t('finance.recentActivity')}</h3>
            <div className="h-px flex-1 mx-4 bg-slate-100" />
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
              <Wallet size={48} className="text-slate-200 mb-4" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('finance.noTransactions')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((log, i) => (
                <motion.div 
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-5 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center relative ${
                    log.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 
                    log.type === 'expense' ? 'bg-rose-50 text-rose-600' : 
                    'bg-blue-50 text-blue-600'
                  }`}>
                    {log.type === 'income' ? <TrendingUp size={20} /> : 
                     log.type === 'expense' ? <TrendingDown size={20} /> : 
                     <DollarSign size={20} />}
                     
                    {/* Halal Indicator */}
                    {log.is_halal === 0 && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center border-2 border-white">
                        <AlertTriangle size={8} className="text-white" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-black text-slate-800 truncate uppercase tracking-tight">
                      {log.category}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                      {new Date(log.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>

                  <div className={`text-sm font-black ${
                    log.type === 'income' ? 'text-emerald-600' : 
                    log.type === 'expense' ? 'text-rose-600' : 
                    'text-blue-600'
                  }`}>
                    {log.type === 'income' ? '+' : '-'}{settings?.currency || '$'}{log.amount.toLocaleString()}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Wealth Hub Widgets */}
        <HubWidgetSection widgetIds={['cash-flow', 'finance-logger', 'goal-tracker']} title={t('finance.wealthApps')} />
      </div>
    </div>
  );
};
