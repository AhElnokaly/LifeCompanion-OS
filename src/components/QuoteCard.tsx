import React from 'react';
import { useTranslation } from '../store/useTranslation';

export const QuoteCard: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <div className="bg-white rounded-[20px] shadow-sm px-6 py-5 flex items-center justify-between w-full mx-auto relative overflow-hidden mt-4 mx-4" style={{ width: 'calc(100% - 32px)' }}>
      <span className="text-[60px] text-slate-200 font-serif leading-none absolute left-2 top-0">“</span>
      <p className="text-[15px] font-medium text-slate-700 italic text-center w-full z-10 px-4">
        {t('quote.daily')}
      </p>
      <span className="text-[60px] text-slate-200 font-serif leading-none absolute right-2 bottom-[-20px] rotate-180">“</span>
    </div>
  );
};
