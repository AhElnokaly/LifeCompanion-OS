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
import { LayoutGrid, List } from 'lucide-react';

export const MuslimHabits: React.FC = () => {
  const [activeView, setActiveView] = useState<'PRAYER' | 'QURAN' | 'FASTING'>('PRAYER');

  return (
    <div className="flex flex-col flex-1 overflow-hidden p-4 relative">
      
      {/* View Switcher */}
      <div className="flex bg-white rounded-2xl p-1 mb-6 border border-slate-100 shadow-sm flex-shrink-0">
        <button 
          onClick={() => setActiveView('PRAYER')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'PRAYER' ? 'bg-[#1B5E20] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          PRAYER & DHIKR
        </button>
        <button 
          onClick={() => setActiveView('QURAN')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'QURAN' ? 'bg-[#1B5E20] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          QURAN
        </button>
        <button 
          onClick={() => setActiveView('FASTING')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'FASTING' ? 'bg-[#1B5E20] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          FASTING
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20 hide-scrollbar">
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
        </AnimatePresence>

        {/* Soul Hub Widgets */}
        <HubWidgetSection widgetIds={['muslim-habits', 'mood-reflector', 'reading-tracker']} title="Soul Apps" />
      </div>
    </div>
  );
};
