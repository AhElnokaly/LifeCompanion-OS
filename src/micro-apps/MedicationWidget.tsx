import React, { useEffect, useState } from 'react';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useHealthStore } from '../store/useHealthStore';
import { Pill, Check } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const MedicationWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { mealLoggedTrigger } = useHealthStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();
  const [pulsePostMeal, setPulsePostMeal] = useState(false);

  const lite = isLiteMode || performanceMode === 'lite';

  useEffect(() => {
    if (mealLoggedTrigger > 0) {
      setPulsePostMeal(true);
      const timer = setTimeout(() => setPulsePostMeal(false), 10000);
      return () => clearTimeout(timer);
    }
  }, [mealLoggedTrigger]);

  const medications = [
    { id: '1', name: 'Vitamin D', time: '10:00 AM', condition: 'Post-meal' },
    { id: '2', name: 'Omega 3', time: '02:00 PM', condition: 'With food' },
    { id: '3', name: 'Magnesium', time: '09:00 PM', condition: 'Before bed' },
  ];

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const loggedMeds = useLiveQuery(
    () => db.globalEvents
      .where('sourceApp')
      .equals('medication-tracker')
      .filter(e => e.startTime >= todayStart.getTime())
      .toArray(),
    []
  );

  const handleTakeMed = async (med: any) => {
    if (navigator.vibrate) navigator.vibrate(50);
    try {
      await db.globalEvents.add({
        title: `Took ${med.name}`,
        startTime: Date.now(),
        sourceApp: 'medication-tracker',
        isCompleted: true,
        priority: 1
      });
    } catch (error) {
      console.error("Failed to log medication:", error);
    }
  };

  const containerClass = "p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500 bg-white border border-slate-100 rounded-2xl shadow-sm";

  if (mode === 'compact') {
    const completedCount = loggedMeds?.length || 0;
    const totalCount = medications.length;
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Pill size={16} className="text-indigo-500" />
            <div className={`text-lg font-mono font-bold tracking-tighter ${completedCount === totalCount ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {completedCount}/{totalCount}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {t('widget.meds.title')}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-800 font-semibold flex items-center gap-2">
          <Pill size={18} className="text-indigo-500" />
          {t('widget.meds.title')}
        </h3>
      </div>

      <div className="flex-1 overflow-x-auto flex gap-3 pb-2 snap-x custom-scrollbar">
        {medications.map((med) => {
          const isCompleted = loggedMeds?.some(l => l.title === `Took ${med.name}`);
          const isPostMeal = med.condition.toLowerCase().includes('meal') || med.condition.toLowerCase().includes('food');
          const shouldPulse = pulsePostMeal && isPostMeal && !isCompleted;

          const cardClass = `min-w-[140px] flex flex-col justify-between p-3 rounded-xl transition-all duration-500 snap-center border ${
            isCompleted 
              ? 'bg-slate-50 border-slate-200 opacity-60' 
              : shouldPulse 
                ? 'bg-indigo-50 border-indigo-300 shadow-sm animate-pulse' 
                : 'bg-white border-slate-100 hover:border-slate-300 shadow-sm'
          }`;

          return (
            <div 
              key={med.id}
              className={cardClass}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-500">{med.time}</span>
                  <button
                    onClick={() => !isCompleted && handleTakeMed(med)}
                    disabled={isCompleted}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all border ${
                      isCompleted 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'bg-slate-50 border-slate-200 text-transparent hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <Check size={14} />
                  </button>
                </div>
                <h4 className={`font-semibold text-sm ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                  {med.name}
                </h4>
              </div>
              <span className={`text-[10px] font-medium mt-2 px-2 py-1 rounded-md w-fit ${
                isCompleted ? 'bg-slate-100 text-slate-400' : 'bg-slate-100 text-slate-500'
              }`}>
                {med.condition}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
