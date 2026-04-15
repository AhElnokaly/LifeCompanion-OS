import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Brain, ArrowRight, X } from 'lucide-react';
import { useLifeScore } from '../../hooks/useLifeScore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';

export const AIInsightsWidget: React.FC = () => {
  const { score, breakdown } = useLifeScore();
  const [insight, setInsight] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  // Simple pattern analysis for now
  useEffect(() => {
    if (score === 0) {
      setInsight("You haven't logged anything today. Start with a small Sunnah habit to build momentum!");
    } else if (breakdown.prayers < 40) {
      setInsight("Try to log your prayers as soon as you finish them. Consistency is key!");
    } else if (breakdown.habits > 30 && breakdown.quran === 0) {
      setInsight("Great job on your habits! Consider adding 5 minutes of Quran reading to balance your day.");
    } else if (score > 100) {
      setInsight("Masha'Allah, you are having a very productive day! Keep up the excellent work.");
    } else {
      setInsight("Small, consistent deeds are the most beloved to Allah. Keep going!");
    }
  }, [score, breakdown]);

  if (!isVisible || !insight) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-3xl p-5 border border-indigo-500/20 relative"
      >
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
        
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center flex-shrink-0 border border-indigo-500/30">
            <Sparkles size={20} className="text-indigo-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-1 flex items-center gap-1">
              <Brain size={12} /> AI Insight
            </h4>
            <p className="text-sm font-medium text-slate-300 leading-relaxed pr-6">
              {insight}
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
