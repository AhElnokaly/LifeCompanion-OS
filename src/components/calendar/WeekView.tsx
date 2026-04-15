// src/components/calendar/WeekView.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';
import { motion } from 'motion/react';
import { useStore } from '../../store/useStore';
import { useTranslation } from '../../store/useTranslation';
import { GlobalEvent } from '../../core/db';
import { toHijri } from '../../utils/hijriConverter';
import { toCoptic } from '../../utils/copticConverter';

interface WeekViewProps {
  events: GlobalEvent[];
}

export const WeekView: React.FC<WeekViewProps> = ({ events }) => {
  const { selectedDate, setSelectedDate, activeCalendarMode } = useStore();
  const { t, language } = useTranslation();

  const formatNum = (num: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(num);
  };

  const daysOfWeekEn = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const daysOfWeekAr = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const displayDaysOfWeek = language === 'ar' ? daysOfWeekAr : daysOfWeekEn;

  const getWeekDays = (date: Date) => {
    const days = [];
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const weekDays = getWeekDays(selectedDate);

  const getAppColor = (sourceApp: string) => {
    switch (sourceApp) {
      case 'muslim-habits': return 'bg-[#2E7D32]';
      case 'water-intake': return 'bg-[#1565C0]';
      case 'work-manager': return 'bg-[#F59E0B]';
      default: return 'bg-[#1565C0]';
    }
  };

  const getDisplayDay = (d: Date) => {
    if (activeCalendarMode === 'hijri') return toHijri(d).day;
    if (activeCalendarMode === 'coptic') return toCoptic(d).day;
    return d.getDate();
  };

  const dayEvents = events
    .filter(e => new Date(e.startTime).toDateString() === selectedDate.toDateString())
    .sort((a, b) => a.startTime - b.startTime);

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0F172A]">
      {/* Horizontal Week Strip */}
      <div className="flex border-b border-white/5 bg-[#0F172A] z-20 sticky top-0 justify-between items-center px-4 py-3">
        {weekDays.map((date, i) => {
          const isSelected = date.toDateString() === selectedDate.toDateString();
          return (
            <motion.div 
              key={i} 
              whileTap={{ scale: 0.9 }}
              className={`flex flex-col items-center justify-center w-12 h-14 rounded-2xl cursor-pointer transition-all ${
                isSelected ? 'bg-[#10B981] text-white scale-110 shadow-lg z-10' : 'hover:bg-white/5 text-slate-400'
              }`}
              onClick={() => setSelectedDate(date)}
            >
              <span className="text-[10px] font-black uppercase tracking-tighter">{displayDaysOfWeek[date.getDay()]}</span>
              <span className={`text-lg font-black mt-0.5 ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                {formatNum(getDisplayDay(date))}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Events List */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#0F172A]">
        {dayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 text-sm py-10">
            <p className="font-bold uppercase tracking-widest opacity-50">{t('calendar.noEvents')}</p>
          </div>
        ) : (
          dayEvents.map(e => {
            const eventDate = new Date(e.startTime);
            const timeString = eventDate.toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
            return (
              <motion.div 
                key={e.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 p-3 bg-[#1E293B] rounded-2xl border border-white/5 shadow-sm hover:bg-white/5 transition-all cursor-pointer group"
              >
                <div className={`w-1.5 h-12 rounded-full ${getAppColor(e.sourceApp)}`} />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-black text-white truncate uppercase tracking-tight">{e.title}</h4>
                  <p className="text-[10px] font-bold text-slate-400 truncate mt-0.5 uppercase tracking-widest">{e.sourceApp}</p>
                </div>
                <div className="text-xs font-black text-[#10B981] whitespace-nowrap bg-[#10B981]/10 px-3 py-1 rounded-lg">
                  {timeString}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
