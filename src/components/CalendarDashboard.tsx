// src/components/CalendarDashboard.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store/useStore';
import { useTranslation } from '../store/useTranslation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { MonthCalendar } from './calendar/MonthCalendar';
import { WeekView } from './calendar/WeekView';
import { DayView } from './calendar/DayView';

export const CalendarDashboard: React.FC = () => {
  const [view, setView] = useState<'MONTH' | 'WEEK' | 'DAY'>('MONTH');
  const { selectedDate, setSelectedDate, setCurrentTab } = useStore();
  const { t } = useTranslation();

  // Fetch events for the current month/week range
  const startOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const endOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59);
  
  const queryStart = new Date(startOfMonth);
  queryStart.setDate(queryStart.getDate() - 7);
  const queryEnd = new Date(endOfMonth);
  queryEnd.setDate(queryEnd.getDate() + 7);

  const events = useLiveQuery(
    () => db.globalEvents
      .where('startTime')
      .between(queryStart.getTime(), queryEnd.getTime())
      .toArray(),
    [selectedDate]
  ) || [];

  return (
    <div className="flex flex-col flex-1 overflow-hidden relative">
      
      <motion.div 
        layout
        className="mx-4 mt-2 bg-white rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden mb-4 relative z-10 flex flex-col flex-1"
      >
        {/* View Tabs */}
        <div className="flex border-b border-slate-100 flex-shrink-0 bg-white/50 backdrop-blur-sm relative">
          {(['MONTH', 'WEEK', 'DAY'] as const).map((v) => (
            <button 
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-4 text-[10px] font-black tracking-widest transition-all relative ${
                view === v ? 'text-[#1565C0]' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {t(`calendar.${v.toLowerCase()}`)}
              {view === v && (
                <motion.div 
                  layoutId="calendar-view-indicator"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#1565C0] rounded-t-full"
                />
              )}
            </button>
          ))}
          <button 
            onClick={() => setSelectedDate(new Date())}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black tracking-widest text-[#1565C0] bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
          >
            {t('header.today')}
          </button>
        </div>
        
        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {view === 'MONTH' && <MonthCalendar events={events} />}
              {view === 'WEEK' && <WeekView events={events} />}
              {view === 'DAY' && <DayView events={events} />}
            </motion.div>
          </AnimatePresence>
        </div>
        
        {/* Add Button (Internal FAB) */}
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentTab('add')}
          className="absolute bottom-6 right-6 w-14 h-14 bg-[#1565C0] text-white rounded-2xl shadow-2xl flex items-center justify-center hover:bg-[#0D47A1] transition-colors z-30 border-2 border-white/20"
        >
          <Plus size={28} strokeWidth={3} />
        </motion.button>
      </motion.div>
      
      {/* Bottom Spacer */}
      <div className="h-4 flex-shrink-0" />
    </div>
  );
};
