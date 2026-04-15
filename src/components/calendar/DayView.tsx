// src/components/calendar/DayView.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../../store/useStore';
import { useTranslation } from '../../store/useTranslation';
import { GlobalEvent } from '../../core/db';

interface DayViewProps {
  events: GlobalEvent[];
}

export const DayView: React.FC<DayViewProps> = ({ events }) => {
  const { selectedDate } = useStore();
  const { language, t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);

  const dayEvents = events
    .filter(e => new Date(e.startTime).toDateString() === selectedDate.toDateString())
    .sort((a, b) => a.startTime - b.startTime);

  const hours = Array.from({ length: 24 }).map((_, i) => i);

  useEffect(() => {
    // Scroll to current time or 8 AM on mount
    if (scrollRef.current) {
      const isToday = new Date().toDateString() === selectedDate.toDateString();
      const targetHour = isToday ? new Date().getHours() : 8;
      scrollRef.current.scrollTop = Math.max(0, (targetHour * 60) - 100);
    }
  }, [selectedDate]);

  const getAppColor = (sourceApp: string) => {
    switch (sourceApp) {
      case 'muslim-habits': return 'bg-[#2E7D32]';
      case 'water-intake': return 'bg-[#1565C0]';
      case 'work-manager': return 'bg-[#F59E0B]';
      default: return 'bg-[#1565C0]';
    }
  };

  const formatNum = (num: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(num);
  };

  const gregorianMonthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const gregorianMonthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const daysOfWeekEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const daysOfWeekAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const dayName = language === 'ar' ? daysOfWeekAr[selectedDate.getDay()] : daysOfWeekEn[selectedDate.getDay()];
  const monthName = language === 'ar' ? gregorianMonthsAr[selectedDate.getMonth()] : gregorianMonthsEn[selectedDate.getMonth()];
  const dateStr = `${dayName}، ${formatNum(selectedDate.getDate())} ${monthName}`;

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0F172A]">
      {/* Day Header */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between bg-[#1E293B]">
        <h3 className="text-sm font-bold text-white">{dateStr}</h3>
        <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
          {dayEvents.length} {t('calendar.events')}
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 custom-scrollbar relative">
        <div className="relative min-h-[1440px]"> {/* 24 hours * 60px */}
          {/* Hour Lines */}
          {hours.map(hour => {
            const timeString = new Date(0, 0, 0, hour).toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
            return (
              <div key={hour} className="absolute w-full border-t border-white/5 flex items-start" style={{ top: `${hour * 60}px` }}>
                <span className="text-[10px] font-black text-slate-500 -mt-2.5 pr-4 bg-[#0F172A] z-10 uppercase tracking-tighter">
                  {timeString}
                </span>
              </div>
            );
          })}

          {/* Events */}
          {dayEvents.map((e, i) => {
            const startDate = new Date(e.startTime);
            const startHour = startDate.getHours();
            const startMin = startDate.getMinutes();
            const top = (startHour + startMin / 60) * 60;
            const height = 48; // Fixed height for now or calculate from duration

            return (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`absolute left-16 right-0 p-3 rounded-2xl border shadow-sm flex flex-col justify-center overflow-hidden group hover:shadow-md transition-all cursor-pointer ${
                  e.sourceApp === 'muslim-habits' ? 'bg-[#1E293B] border-emerald-500/30' : 
                  e.sourceApp === 'water-intake' ? 'bg-[#1E293B] border-sky-500/30' : 
                  e.sourceApp === 'work-manager' ? 'bg-[#1E293B] border-amber-500/30' : 
                  'bg-[#1E293B] border-blue-500/30'
                }`}
                style={{ top: `${top}px`, height: `${height}px` }}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-1 h-full absolute left-0 rounded-r-full ${getAppColor(e.sourceApp)}`} />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-black text-white truncate uppercase tracking-tight">{e.title}</h4>
                    <p className="text-[9px] font-bold text-slate-400 truncate uppercase tracking-widest mt-0.5">{e.sourceApp}</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-auto bg-white/5 px-2 py-1 rounded-lg">
                    {startDate.toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                  </span>
                </div>
              </motion.div>
            );
          })}

          {/* Current Time Indicator */}
          {new Date().toDateString() === selectedDate.toDateString() && (
            <div 
              className="absolute left-16 right-0 border-t-2 border-[#10B981] z-20 flex items-center"
              style={{ top: `${(new Date().getHours() + new Date().getMinutes() / 60) * 60}px` }}
            >
              <div className="w-2 h-2 bg-[#10B981] rounded-full -ml-1 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
