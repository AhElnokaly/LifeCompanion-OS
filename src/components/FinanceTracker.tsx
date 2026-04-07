// src/components/FinanceTracker.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, TrendingUp, TrendingDown, Plus, MoreVertical, CreditCard, DollarSign, PieChart, ArrowUpRight, ArrowDownRight, Target } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { HubWidgetSection } from './HubWidgetSection';

export const FinanceTracker: React.FC = () => {
  const logs = useLiveQuery(() => db.financeLog.toArray()) || [];

  const totals = logs.reduce((acc, log) => {
    if (log.type === 'income') acc.income += log.amount;
    else if (log.type === 'expense') acc.expense += log.amount;
    else if (log.type === 'savings') acc.savings += log.amount;
    return acc;
  }, { income: 0, expense: 0, savings: 0 });

  const balance = totals.income - totals.expense;
  const recentTransactions = [...logs].sort((a, b) => b.date - a.date).slice(0, 10);

  const chartData = [
    { name: 'Income', value: totals.income, color: '#10B981' },
    { name: 'Expense', value: totals.expense, color: '#EF4444' },
    { name: 'Savings', value: totals.savings, color: '#3B82F6' },
  ].filter(d => d.value > 0);

  return (
    <div className="flex flex-col flex-1 overflow-hidden p-6 bg-[#F8FAFC]">
      {/* Premium Balance Card */}
      <div className="bg-[#0F172A] rounded-[3rem] p-8 text-white mb-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 -mr-20 -mt-20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/10 -ml-20 -mb-20 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-10">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total Balance</p>
              <h2 className="text-5xl font-black tracking-tighter mt-2">${balance.toLocaleString()}</h2>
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
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Income</span>
              </div>
              <p className="text-xl font-black text-emerald-400">${totals.income.toLocaleString()}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-3xl backdrop-blur-md border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-rose-500/20 rounded-lg flex items-center justify-center">
                  <ArrowDownRight size={14} className="text-rose-400" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Expense</span>
              </div>
              <p className="text-xl font-black text-rose-400">${totals.expense.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto space-y-8 pb-24 scrollbar-hide">
        {/* Analytics Section */}
        {chartData.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Analytics</h3>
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
                    <span className="text-[10px] font-black text-slate-800">${d.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Transactions Section */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Recent Activity</h3>
            <div className="h-px flex-1 mx-4 bg-slate-100" />
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
              <Wallet size={48} className="text-slate-200 mb-4" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No transactions found</p>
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
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    log.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 
                    log.type === 'expense' ? 'bg-rose-50 text-rose-600' : 
                    'bg-blue-50 text-blue-600'
                  }`}>
                    {log.type === 'income' ? <TrendingUp size={20} /> : 
                     log.type === 'expense' ? <TrendingDown size={20} /> : 
                     <DollarSign size={20} />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-black text-slate-800 truncate uppercase tracking-tight">
                      {log.category}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                      {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>

                  <div className={`text-sm font-black ${
                    log.type === 'income' ? 'text-emerald-600' : 
                    log.type === 'expense' ? 'text-rose-600' : 
                    'text-blue-600'
                  }`}>
                    {log.type === 'income' ? '+' : '-'}${log.amount.toLocaleString()}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Goals Section (Placeholder) */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Financial Goals</h3>
            <div className="h-px flex-1 mx-4 bg-slate-100" />
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                  <Target size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">New iPhone</h4>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">$800 / $1200</p>
                </div>
              </div>
              <span className="text-[10px] font-black text-indigo-600">66%</span>
            </div>
            <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 w-[66%] rounded-full" />
            </div>
          </div>
        </section>

        {/* Wealth Hub Widgets */}
        <HubWidgetSection widgetIds={['cash-flow', 'quick-logger', 'goal-tracker']} title="Wealth Apps" />
      </div>
    </div>
  );
};
