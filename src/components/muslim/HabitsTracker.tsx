// src/components/muslim/HabitsTracker.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, CheckCircle2, Circle, Star, Trash2, X } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Habit } from '../../core/db';
import { useTranslation } from '../../store/useTranslation';
import { softDelete } from '../../core/archive';

export const HabitsTracker: React.FC = () => {
  const { t } = useTranslation();
  const [showAdd, setShowAdd] = useState(false);
  const [newHabit, setNewHabit] = useState({ name: '', category: 'general', is_sunnah: false });
  
  const today = new Date().toISOString().split('T')[0];

  const habits = useLiveQuery(() => 
    db.habits.filter(h => h.deleted_at === null).toArray()
  ) || [];

  const completions = useLiveQuery(() => 
    db.habit_completions.where('completed_date').equals(today).toArray()
  ) || [];

  const handleToggleHabit = async (habitId: number) => {
    const existing = completions.find(c => c.habit_id === habitId);
    if (existing) {
      await db.habit_completions.delete(existing.id!);
    } else {
      await db.habit_completions.add({
        habit_id: habitId,
        completed_date: today,
        completed_at: Date.now(),
        note: null
      });
    }
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.name.trim()) return;

    await db.habits.add({
      name: newHabit.name,
      category: newHabit.category,
      is_sunnah: newHabit.is_sunnah ? 1 : 0,
      frequency: 'daily',
      target_days: null,
      sort_order: 0,
      created_at: Date.now(),
      deleted_at: null
    });

    setNewHabit({ name: '', category: 'general', is_sunnah: false });
    setShowAdd(false);
  };

  const handleDeleteHabit = async (id: number) => {
    await softDelete('habits', id);
  };

  // Calculate Score
  let score = 0;
  completions.forEach(c => {
    const habit = habits.find(h => h.id === c.habit_id);
    if (habit) {
      score += 10; // Base points
      if (habit.is_sunnah === 1) {
        score += 5; // Sunnah Bonus
      }
    }
  });

  return (
    <div className="space-y-6">
      {/* Score Card */}
      <div className="bg-gradient-to-br from-[#10B981] to-[#059669] rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold opacity-80 uppercase tracking-widest mb-1">Today's Score</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black">{score}</span>
              <span className="text-sm font-bold opacity-80">pts</span>
            </div>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20">
            <Star size={32} className="text-[#FFD700] fill-[#FFD700]" />
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center px-2">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
          Daily Habits
        </h3>
        <button 
          onClick={() => setShowAdd(true)}
          className="p-2 bg-[#10B981] text-white rounded-xl transition-colors shadow-md shadow-emerald-500/20"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Add Habit Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.form 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            onSubmit={handleAddHabit}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 text-sm uppercase tracking-widest">New Habit</h4>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            
            <input 
              type="text" 
              placeholder="Habit Name..." 
              value={newHabit.name}
              onChange={e => setNewHabit({...newHabit, name: e.target.value})}
              className="w-full text-sm font-bold text-slate-800 placeholder-slate-400 border-none focus:ring-0 p-0 mb-4 bg-slate-50 rounded-xl px-3 py-2"
              autoFocus
            />
            
            <div className="flex items-center justify-between mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={newHabit.is_sunnah}
                  onChange={e => setNewHabit({...newHabit, is_sunnah: e.target.checked})}
                  className="rounded text-[#10B981] focus:ring-[#10B981] w-4 h-4"
                />
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                  <Star size={12} className="text-[#FFD700] fill-[#FFD700]" />
                  Is Sunnah? (+5 Bonus)
                </span>
              </label>
            </div>

            <button type="submit" className="w-full text-xs font-bold text-white bg-[#10B981] px-4 py-3 rounded-xl shadow-sm hover:bg-[#059669] transition-colors">
              Save Habit
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Habits List */}
      <div className="space-y-3">
        {habits.length === 0 && !showAdd ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-300">
            <CheckCircle2 size={48} className="opacity-20 mb-4" />
            <p className="text-xs font-bold uppercase tracking-widest">No habits added yet.</p>
          </div>
        ) : (
          habits.map(habit => {
            const isCompleted = completions.some(c => c.habit_id === habit.id);
            
            return (
              <motion.div 
                key={habit.id} 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group ${
                  isCompleted ? 'opacity-60 bg-slate-50' : ''
                }`}
              >
                <button 
                  onClick={() => handleToggleHabit(habit.id!)}
                  className={`transition-colors ${isCompleted ? 'text-[#10B981]' : 'text-slate-300 hover:text-[#10B981]'}`}
                >
                  {isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-black text-slate-800 truncate tracking-tight ${
                      isCompleted ? 'line-through text-slate-400' : ''
                    }`}>
                      {habit.name}
                    </h4>
                    {habit.is_sunnah === 1 && (
                      <span title="Sunnah Habit">
                        <Star size={12} className="text-[#FFD700] fill-[#FFD700]" />
                      </span>
                    )}
                  </div>
                  {habit.is_sunnah === 1 && (
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-0.5">
                      +15 pts (Includes Sunnah Bonus)
                    </p>
                  )}
                  {habit.is_sunnah === 0 && (
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                      +10 pts
                    </p>
                  )}
                </div>

                <button 
                  onClick={() => handleDeleteHabit(habit.id!)}
                  className="text-slate-300 hover:text-rose-500 transition-colors p-2 opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
