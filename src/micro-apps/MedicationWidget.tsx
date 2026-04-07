import React, { useEffect, useState } from 'react';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useHealthStore } from '../store/useHealthStore';
import { Pill, Check } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

export const MedicationWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { mealLoggedTrigger } = useHealthStore();
  const { performanceMode } = useSettingsStore();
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

  const containerClass = lite
    ? "p-5 flex flex-col h-full rounded-2xl bg-rose-900/30 border border-rose-500/20 overflow-hidden"
    : "p-5 flex flex-col h-full bg-rose-900/30 backdrop-blur-xl rounded-2xl shadow-lg border border-rose-500/20 overflow-hidden";

  if (mode === 'compact') {
    const completedCount = loggedMeds?.length || 0;
    const totalCount = medications.length;
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Pill size={16} className="text-indigo-400" />
            <div className={`text-lg font-mono font-bold tracking-tighter ${completedCount === totalCount ? 'text-emerald-400' : 'text-indigo-400'}`}>
              {completedCount}/{totalCount}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Meds
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-200 font-semibold flex items-center gap-2">
          <Pill size={18} className="text-indigo-400" />
          Medications
        </h3>
      </div>

      <div className="flex-1 overflow-x-auto flex gap-3 pb-2 snap-x scrollbar-hide">
        {medications.map((med) => {
          const isCompleted = loggedMeds?.some(l => l.title === `Took ${med.name}`);
          const isPostMeal = med.condition.toLowerCase().includes('meal') || med.condition.toLowerCase().includes('food');
          const shouldPulse = pulsePostMeal && isPostMeal && !isCompleted;

          const cardClass = lite
            ? `min-w-[140px] flex flex-col justify-between p-3 rounded-xl transition-all duration-500 snap-center ${isCompleted ? 'bg-slate-700 border border-slate-600 opacity-50' : shouldPulse ? 'bg-indigo-900/50 border border-indigo-500/50' : 'bg-slate-700/50 border border-slate-600'}`
            : `min-w-[140px] flex flex-col justify-between p-3 rounded-xl transition-all duration-500 snap-center ${isCompleted ? 'bg-indigo-500/10 border border-indigo-500/20 opacity-50' : shouldPulse ? 'bg-indigo-500/20 border border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse' : 'bg-slate-800/50 border border-slate-700/50'}`;

          return (
            <div 
              key={med.id}
              className={cardClass}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-300">{med.time}</span>
                  <button
                    onClick={() => !isCompleted && handleTakeMed(med)}
                    disabled={isCompleted}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      isCompleted ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-transparent hover:bg-slate-600'
                    }`}
                  >
                    <Check size={14} />
                  </button>
                </div>
                <h4 className={`font-semibold text-sm ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                  {med.name}
                </h4>
              </div>
              <span className={`text-[10px] font-medium mt-2 px-2 py-1 rounded-md w-fit ${
                isCompleted ? 'bg-slate-800 text-slate-500' : 'bg-slate-800 text-slate-400'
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
