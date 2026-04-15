// src/components/widgets/TaskManager.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTasks } from '../../hooks/useTasks';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { Check, Zap } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function TaskManager() {
  const { tasks, toggleTask } = useTasks();
  const setActiveTask = useEcosystemStore((state) => state.setActiveTask);
  const [rippleId, setRippleId] = useState<number | null>(null);
  const { t } = useTranslation();

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const totalCount = tasks.length;

  const handleDeepWork = (id: number, title: string) => {
    setActiveTask(id, title);
    // Scroll to Focus Engine (assuming it has an id="focus-engine")
    document.getElementById('focus-engine')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggle = (id: number, isCompleted: boolean) => {
    toggleTask(id, !isCompleted);
    if (!isCompleted) {
      setRippleId(id);
      setTimeout(() => setRippleId(null), 600);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col h-full overflow-hidden relative">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800">{t('widget.work.targets')}</h2>
        <span className="text-sm text-slate-500">
          {completedCount}/{totalCount} {t('widget.work.completed')}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-center justify-between p-3 rounded-xl transition-colors relative ${
              task.isCompleted ? 'bg-slate-50' : 'bg-slate-50 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            {/* Ripple Effect */}
            <AnimatePresence>
              {rippleId === task.id && (
                <motion.div
                  initial={{ scale: 0, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-8 h-8 bg-emerald-400 rounded-full pointer-events-none z-0"
                />
              )}
            </AnimatePresence>

            <div className="flex items-center gap-3 overflow-hidden relative z-10">
              <motion.button
                whileTap={{ scale: 0.8 }}
                onClick={() => task.id && handleToggle(task.id, task.isCompleted)}
                className={`w-6 h-6 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-colors ${
                  task.isCompleted
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'border-slate-300 hover:border-emerald-400'
                }`}
              >
                {task.isCompleted && <Check className="w-4 h-4 text-white" />}
              </motion.button>
              <span
                className={`truncate text-sm transition-all ${
                  task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'
                }`}
              >
                {task.title}
              </span>
            </div>

            {task.priority > 0 && !task.isCompleted && (
              <button
                onClick={() => task.id && handleDeepWork(task.id, task.title)}
                className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100 transition-colors flex-shrink-0 ml-2 relative z-10 border border-blue-100"
              >
                <Zap className="w-3 h-3" />
                {t('widget.work.deepWork')}
              </button>
            )}
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="text-center text-slate-400 text-sm mt-8">{t('widget.work.noTargets')}</div>
        )}
      </div>
    </div>
  );
}
