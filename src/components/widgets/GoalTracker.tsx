// src/components/widgets/GoalTracker.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../core/db';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { Target } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function GoalTracker() {
  const financeUpdateTrigger = useEcosystemStore((state) => state.financeUpdateTrigger);
  const [saved, setSaved] = useState(0);
  const [showParticles, setShowParticles] = useState(false);
  const goalAmount = 10000; // Example goal
  const { t } = useTranslation();

  useEffect(() => {
    const fetchSavings = async () => {
      const savingsLogs = await db.financeLog
        .filter((log) => log.type === 'savings')
        .toArray();

      const totalSaved = savingsLogs.reduce((sum, log) => sum + log.amount, 0);
      
      // Trigger particles if savings increased and hit a multiple of 1000
      if (totalSaved > saved && Math.floor(totalSaved / 1000) > Math.floor(saved / 1000)) {
        setShowParticles(true);
        setTimeout(() => setShowParticles(false), 2000);
      }
      
      setSaved(totalSaved);
    };

    fetchSavings();
  }, [financeUpdateTrigger, saved]);

  const progress = Math.min((saved / goalAmount) * 100, 100);

  // Generate a simple S-Curve path for the SVG
  const generateSCurve = () => {
    return "M 0 60 C 40 60, 60 10, 100 10";
  };

  const generateActualCurve = (prog: number) => {
    const x = Math.max(0, Math.min(prog, 100));
    // A rough approximation of the S-Curve progress
    const y = 60 - (50 * (x / 100)); 
    return `M 0 60 Q ${x/2} 60, ${x} ${y}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col h-full relative overflow-hidden">
      <AnimatePresence>
        {showParticles && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none z-0"
          >
            {/* Simple particle effect simulation */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-start mb-4 z-10">
        <div>
          <h2 className="text-sm font-medium text-slate-500 flex items-center gap-2">
            <Target className="w-4 h-4" /> {t('widget.goal.emergencyFund')}
          </h2>
          <div className="text-2xl font-bold text-slate-800 mt-1">
            ${saved.toLocaleString()} <span className="text-sm font-normal text-slate-400">/ ${goalAmount.toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-emerald-50 text-emerald-600 text-xs font-bold px-2 py-1 rounded-md border border-emerald-100">
          {progress.toFixed(1)}%
        </div>
      </div>

      <div className="flex-1 flex items-end relative z-10 mt-4">
        <svg className="w-full h-16" viewBox="0 0 100 70" preserveAspectRatio="none">
          {/* Projected S-Curve (Dashed) */}
          <path
            d={generateSCurve()}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="text-slate-200"
          />
          {/* Actual Progress Curve */}
          <motion.path
            d={generateActualCurve(progress)}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            className="text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
      </div>
    </div>
  );
}
