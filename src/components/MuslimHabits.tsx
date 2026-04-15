// src/components/MuslimHabits.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HubWidgetSection } from './HubWidgetSection';
import { PrayerTracker } from './muslim/PrayerTracker';
import { DhikrTracker } from './muslim/DhikrTracker';
import { FastingTracker } from './muslim/FastingTracker';
import { QuranTracker } from './muslim/QuranTracker';
import { FridayMode } from './muslim/FridayMode';
import { HabitsTracker } from './muslim/HabitsTracker';
import { LayoutGrid, List } from 'lucide-react';
import { useTranslation } from '../store/useTranslation';

export const MuslimHabits: React.FC = () => {
  const [activeView, setActiveView] = useState<'PRAYER' | 'QURAN' | 'FASTING' | 'HABITS'>('PRAYER');
  const { t } = useTranslation();

  return (
    <div className="flex flex-col flex-1 overflow-hidden p-4 relative">
      
      {/* View Switcher */}
      <div className="flex bg-[#1E293B] rounded-2xl p-1 mb-6 border border-white/5 shadow-sm flex-shrink-0 overflow-x-auto custom-scrollbar">
        <button 
          onClick={() => setActiveView('PRAYER')}
          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'PRAYER' ? 'bg-[#10B981] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {t('muslim.prayerDhikr')}
        </button>
        <button 
          onClick={() => setActiveView('QURAN')}
          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'QURAN' ? 'bg-[#10B981] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {t('muslim.quran')}
        </button>
        <button 
          onClick={() => setActiveView('FASTING')}
          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'FASTING' ? 'bg-[#10B981] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {t('muslim.fasting')}
        </button>
        <button 
          onClick={() => setActiveView('HABITS')}
          className={`flex-1 min-w-[80px] flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'HABITS' ? 'bg-[#10B981] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          HABITS
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar">
        <FridayMode />

        <AnimatePresence mode="wait">
          {activeView === 'PRAYER' && (
            <motion.div 
              key="prayer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <PrayerTracker />
              <DhikrTracker />
            </motion.div>
          )}
          
          {activeView === 'QURAN' && (
            <motion.div 
              key="quran"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <QuranTracker />
            </motion.div>
          )}

          {activeView === 'FASTING' && (
            <motion.div 
              key="fasting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <FastingTracker />
            </motion.div>
          )}

          {activeView === 'HABITS' && (
            <motion.div 
              key="habits"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <HabitsTracker />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Soul Hub Widgets */}
        <HubWidgetSection widgetIds={['muslim-habits', 'mood-reflector', 'reading-tracker']} title={t('muslim.soulApps')} />
      </div>
    </div>
  );
};
