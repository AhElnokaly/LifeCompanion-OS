// src/components/calendar/MonthCalendar.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useTranslation } from '../../store/useTranslation';
import { toHijri } from '../../utils/hijriConverter';
import { toCoptic } from '../../utils/copticConverter';
import { GlobalEvent } from '../../core/db';

interface MonthCalendarProps {
  events: GlobalEvent[];
}

export const MonthCalendar: React.FC<MonthCalendarProps> = ({ events }) => {
  const { selectedDate, setSelectedDate, activeCalendarMode } = useStore();
  const { language } = useTranslation();

  const formatNum = (num: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(num);
  };

  const handlePrevMonth = () => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setSelectedDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setSelectedDate(newDate);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const days = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        day: daysInPrevMonth - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, daysInPrevMonth - i)
      });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(year, month, i)
      });
    }
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(year, month + 1, i)
      });
    }
    return days;
  };

  const calendarDays = getDaysInMonth(selectedDate);
  const daysOfWeekEn = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const daysOfWeekAr = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const displayDaysOfWeek = language === 'ar' ? daysOfWeekAr : daysOfWeekEn;

  const getAppColor = (sourceApp: string) => {
    switch (sourceApp) {
      case 'muslim-habits': return 'bg-[#2E7D32]';
      case 'water-intake': return 'bg-[#1565C0]';
      case 'work-manager': return 'bg-[#F59E0B]';
      default: return 'bg-[#1565C0]';
    }
  };

  const getMonthHeader = () => {
    if (activeCalendarMode === 'hijri') {
      const hijri = toHijri(selectedDate);
      return language === 'ar' ? `${hijri.monthNameAr} ${formatNum(hijri.year)}` : `${hijri.monthName} ${formatNum(hijri.year)}`;
    } else if (activeCalendarMode === 'coptic') {
      const coptic = toCoptic(selectedDate);
      return language === 'ar' ? `${coptic.monthNameAr} ${formatNum(coptic.year)}` : `${coptic.monthName} ${formatNum(coptic.year)}`;
    } else {
      const gregorianMonthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const gregorianMonthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      const monthName = language === 'ar' ? gregorianMonthsAr[selectedDate.getMonth()] : gregorianMonthsEn[selectedDate.getMonth()];
      return `${monthName} ${formatNum(selectedDate.getFullYear())}`;
    }
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Month Header */}
      <div className="flex justify-between items-center p-4">
        <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
          <ChevronLeft size={20} className={`text-[#1565C0] ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>
        <h2 className="text-sm font-black tracking-widest text-slate-800 uppercase">
          {getMonthHeader()}
        </h2>
        <button onClick={handleNextMonth} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
          <ChevronRight size={20} className={`text-slate-300 ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Grid */}
      <div className="px-4 pb-4 flex-1 flex flex-col">
        <div className="grid grid-cols-7 gap-1 text-center mb-2 flex-shrink-0">
          {displayDaysOfWeek.map(day => (
            <div key={day} className="text-[10px] font-black text-slate-400 tracking-tighter">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 grid-rows-6 gap-1 text-center flex-1">
          {calendarDays.map((item, index) => {
            const isSelected = selectedDate.toDateString() === item.date.toDateString();
            const hijri = toHijri(item.date);
            const coptic = toCoptic(item.date);
            
            const dayEvents = events.filter(e => 
              new Date(e.startTime).toDateString() === item.date.toDateString()
            );

            let primaryDay = item.day;
            const gregorianMonthsShortEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const gregorianMonthsShortAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
            
            let secondaryLabel = language === 'ar' ? hijri.monthNameAr : hijri.monthName;

            if (activeCalendarMode === 'hijri') {
              primaryDay = hijri.day;
              secondaryLabel = language === 'ar' ? gregorianMonthsShortAr[item.date.getMonth()] : gregorianMonthsShortEn[item.date.getMonth()];
            } else if (activeCalendarMode === 'coptic') {
              primaryDay = coptic.day;
              secondaryLabel = language === 'ar' ? gregorianMonthsShortAr[item.date.getMonth()] : gregorianMonthsShortEn[item.date.getMonth()];
            }

            return (
              <div 
                key={index} 
                className={`flex flex-col items-center justify-center relative cursor-pointer rounded-2xl transition-all ${
                  isSelected ? 'bg-[#1565C0] text-white shadow-lg scale-105 z-10' : 'hover:bg-slate-50'
                }`}
                onClick={() => setSelectedDate(item.date)}
              >
                <span className={`text-base sm:text-lg font-black ${
                  isSelected ? 'text-white' : item.isCurrentMonth ? 'text-slate-800' : 'text-slate-300'
                }`}>
                  {formatNum(primaryDay)}
                </span>
                
                <span className={`text-[8px] font-bold -mt-1 uppercase tracking-tighter ${
                  isSelected ? 'text-blue-100' : 'text-slate-400'
                }`}>
                  {secondaryLabel}
                </span>

                {/* Event Dots */}
                <div className="flex gap-0.5 mt-1 absolute bottom-1">
                  {dayEvents.slice(0, 3).map((e, i) => (
                    <div key={i} className={`w-1 h-1 rounded-full ${getAppColor(e.sourceApp)}`} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
