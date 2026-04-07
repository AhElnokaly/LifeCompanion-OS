// src/components/TripleDateBar.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';
import { CloudSun } from 'lucide-react';
import { toHijri } from '../utils/hijriConverter';
import { toCoptic } from '../utils/copticConverter';
import { useStore } from '../store/useStore';
import { useTranslation } from '../store/useTranslation';

interface TripleDateBarProps {
  selectedDate: Date;
  showWeatherIcon?: boolean;
}

export const TripleDateBar: React.FC<TripleDateBarProps> = ({ selectedDate, showWeatherIcon = true }) => {
  const { activeCalendarMode, setActiveCalendarMode } = useStore();
  const { t, language } = useTranslation();

  const formatNum = (num: number | string) => {
    const n = typeof num === 'string' ? parseInt(num, 10) : num;
    if (isNaN(n)) return num;
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(n);
  };

  const gregorianMonthsEn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const gregorianMonthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  
  const gregorianDay = formatNum(selectedDate.getDate());
  const gregorianMonth = language === 'ar' ? gregorianMonthsAr[selectedDate.getMonth()] : gregorianMonthsEn[selectedDate.getMonth()];
  
  const hijri = toHijri(selectedDate);
  const hijriDay = formatNum(hijri.day);
  const hijriMonthYear = `${language === 'ar' ? hijri.monthNameAr : hijri.monthName} ${formatNum(hijri.year)}`;

  const coptic = toCoptic(selectedDate);
  const copticDay = formatNum(coptic.day);
  const copticMonthYear = `${language === 'ar' ? coptic.monthNameAr : coptic.monthName} ${formatNum(coptic.year)}`;

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 flex items-center justify-between w-full border border-slate-100">
      {/* Gregorian */}
      <div 
        className={`flex flex-col items-center flex-1 cursor-pointer transition-all ${activeCalendarMode === 'gregorian' ? 'scale-110' : 'opacity-70 hover:opacity-100'}`}
        onClick={() => setActiveCalendarMode('gregorian')}
      >
        <span className={`text-3xl leading-none text-[#1565C0] ${activeCalendarMode === 'gregorian' ? 'font-black' : 'font-bold'}`}>{gregorianDay}</span>
        <span className={`text-[11px] uppercase mt-1 tracking-tighter text-slate-500 ${activeCalendarMode === 'gregorian' ? 'font-black' : 'font-bold'}`}>{gregorianMonth}</span>
        <span className={`text-[9px] mt-0.5 text-[#1565C0] ${activeCalendarMode === 'gregorian' ? 'font-black' : 'font-medium'}`}>{t('calendar.gregorian')}</span>
      </div>

      <div className="w-px h-10 bg-slate-200 mx-1"></div>

      {/* Hijri */}
      <div 
        className={`flex flex-col items-center flex-1 cursor-pointer transition-all ${activeCalendarMode === 'hijri' ? 'scale-110' : 'opacity-70 hover:opacity-100'}`}
        onClick={() => setActiveCalendarMode('hijri')}
      >
        <span className={`text-3xl leading-none text-[#2E7D32] ${activeCalendarMode === 'hijri' ? 'font-black' : 'font-bold'}`}>{hijriDay}</span>
        <span className={`text-[11px] mt-1 text-center leading-tight tracking-tighter text-slate-500 ${activeCalendarMode === 'hijri' ? 'font-black' : 'font-bold'}`}>{hijriMonthYear}</span>
        <span className={`text-[9px] mt-0.5 text-[#2E7D32] ${activeCalendarMode === 'hijri' ? 'font-black' : 'font-medium'}`}>{t('calendar.hijri')}</span>
      </div>

      <div className="w-px h-10 bg-slate-200 mx-1"></div>

      {/* Coptic */}
      <div 
        className={`flex flex-col items-center flex-1 cursor-pointer transition-all ${activeCalendarMode === 'coptic' ? 'scale-110' : 'opacity-70 hover:opacity-100'}`}
        onClick={() => setActiveCalendarMode('coptic')}
      >
        <span className={`text-3xl leading-none text-[#6A1B9A] ${activeCalendarMode === 'coptic' ? 'font-black' : 'font-bold'}`}>{copticDay}</span>
        <span className={`text-[11px] uppercase mt-1 text-center leading-tight tracking-tighter text-slate-500 ${activeCalendarMode === 'coptic' ? 'font-black' : 'font-bold'}`}>{copticMonthYear}</span>
        <span className={`text-[9px] mt-0.5 text-[#6A1B9A] ${activeCalendarMode === 'coptic' ? 'font-black' : 'font-medium'}`}>{t('calendar.coptic')}</span>
      </div>

      {showWeatherIcon && (
        <>
          <div className="w-px h-10 bg-slate-200 mx-1"></div>
          <div className="flex flex-col items-center justify-center pl-2 pr-1">
            <CloudSun size={24} className="text-sky-500" />
            <span className="text-xs font-black text-slate-700 mt-1">{formatNum(24)}°</span>
          </div>
        </>
      )}
    </div>
  );
};
