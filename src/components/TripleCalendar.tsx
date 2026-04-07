import React from 'react';
import { useStore } from '../store/useStore';
import moment from 'moment-hijri';

const copticMonths = [
  'Thout', 'Paopi', 'Hathor', 'Koiak', 'Tobi', 'Meshir', 
  'Baramhat', 'Parmouti', 'Pashons', 'Paoni', 'Epip', 'Mesori', 'Nasie'
];

export const TripleCalendar: React.FC = () => {
  const { selectedDate, activeCalendarMode, setActiveCalendarMode } = useStore();

  const gregorianDay = selectedDate.getDate();
  const gregorianMonth = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(selectedDate);

  const hijriDay = moment(selectedDate).format('iD');
  const hijriMonth = moment(selectedDate).format('iMMMM'); // Full month name

  const copticParts = new Intl.DateTimeFormat('en-US-u-ca-coptic', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(selectedDate);
  const copticDay = copticParts.find(p => p.type === 'day')?.value || '1';
  const copticMonthNum = parseInt(copticParts.find(p => p.type === 'month')?.value || '1', 10);
  const copticYear = copticParts.find(p => p.type === 'year')?.value.split(' ')[0] || '1';
  const copticMonth = copticMonths[copticMonthNum - 1] || 'Unknown';

  return (
    <div className="mx-4 bg-white rounded-2xl shadow-sm p-2 flex items-center justify-between z-10 relative">
      <div 
        onClick={() => setActiveCalendarMode('gregorian')}
        className={`flex-1 flex flex-col items-center py-2 cursor-pointer transition-all rounded-xl ${activeCalendarMode === 'gregorian' ? 'bg-[#F1F5F9] border border-slate-200 shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}
      >
        <span className="text-3xl font-bold text-[#1976D2] leading-none mb-1">{gregorianDay}</span>
        <span className="text-[10px] font-semibold text-gray-800 uppercase tracking-wide">{gregorianMonth}</span>
        <span className="text-[11px] text-[#1976D2] font-medium">Gregorian</span>
      </div>
      
      <div className="w-[1px] h-12 bg-gray-200 mx-1"></div>
      
      <div 
        onClick={() => setActiveCalendarMode('hijri')}
        className={`flex-1 flex flex-col items-center py-2 cursor-pointer transition-all rounded-xl ${activeCalendarMode === 'hijri' ? 'bg-[#F1F5F9] border border-slate-200 shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}
      >
        <span className="text-3xl font-bold text-[#43A047] leading-none mb-1">{hijriDay}</span>
        <span className="text-[10px] font-semibold text-gray-800 uppercase tracking-wide">{hijriMonth} AH</span>
        <span className="text-[11px] text-[#43A047] font-medium">Hijri</span>
      </div>
      
      <div className="w-[1px] h-12 bg-gray-200 mx-1"></div>
      
      <div 
        onClick={() => setActiveCalendarMode('coptic')}
        className={`flex-1 flex flex-col items-center py-2 cursor-pointer transition-all rounded-xl ${activeCalendarMode === 'coptic' ? 'bg-[#F1F5F9] border border-slate-200 shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}
      >
        <span className="text-3xl font-bold text-[#8E24AA] leading-none mb-1">{copticDay}</span>
        <span className="text-[10px] font-semibold text-gray-800 uppercase tracking-wide">{copticMonth} {copticYear}</span>
        <span className="text-[11px] text-[#8E24AA] font-medium">Coptic</span>
      </div>
    </div>
  );
};
