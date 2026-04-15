import React, { useState, useEffect } from 'react';
import { db } from '../core/db';
import { useHealthStore } from '../store/useHealthStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { Utensils, Clock, Plus } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const NutritionWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { triggerMealLogged } = useHealthStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();
  const [isFasting, setIsFasting] = useState(true);
  const [fastingStartTime, setFastingStartTime] = useState<number | null>(null);
  const [elapsedHours, setElapsedHours] = useState(0);

  const lite = isLiteMode || performanceMode === 'lite';

  const FASTING_GOAL = 16;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isFasting && fastingStartTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const diff = now - fastingStartTime;
        setElapsedHours(diff / (1000 * 60 * 60));
      }, 60000); // Update every minute
    }
    return () => clearInterval(interval);
  }, [isFasting, fastingStartTime]);

  const handleLogMeal = async (mealType: string) => {
    if (navigator.vibrate) navigator.vibrate(50);
    
    try {
      await db.globalEvents.add({
        title: `Logged ${mealType}`,
        startTime: Date.now(),
        sourceApp: 'nutrition-log',
        isCompleted: true,
        priority: 1
      });
      
      setIsFasting(false);
      setFastingStartTime(null);
      triggerMealLogged();
    } catch (error) {
      console.error("Failed to log meal:", error);
    }
  };

  const startFasting = () => {
    setIsFasting(true);
    setFastingStartTime(Date.now());
    setElapsedHours(0);
  };

  const progress = Math.min((elapsedHours / FASTING_GOAL) * 100, 100);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const containerClass = "p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500 bg-white border border-slate-100 rounded-2xl shadow-sm";

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            {isFasting ? <Clock size={16} className="text-amber-500" /> : <Utensils size={16} className="text-orange-500" />}
            <div className={`text-lg font-mono font-bold tracking-tighter ${isFasting ? 'text-amber-600' : 'text-orange-600'}`}>
              {isFasting ? `${elapsedHours.toFixed(1)}h` : t('widget.nutrition.log')}
            </div>
          </div>
          <button
            onClick={() => {
              const el = document.getElementById('widget-nutrition-log');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isFasting ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
            }`}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-800 font-semibold flex items-center gap-2">
          {isFasting ? <Clock size={18} className="text-amber-500" /> : <Utensils size={18} className="text-orange-500" />}
          {isFasting ? t('widget.nutrition.fasting') : t('widget.nutrition.title')}
        </h3>
        <button 
          onClick={() => isFasting ? setIsFasting(false) : startFasting()}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
            isFasting ? 'bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100' : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          {isFasting ? t('widget.nutrition.endFast') : t('widget.nutrition.startFast')}
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center">
        {isFasting ? (
          <div className="relative flex items-center justify-center w-32 h-32">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-slate-100"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-out text-amber-500"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-slate-800">{elapsedHours.toFixed(1)}</span>
              <span className="text-[10px] text-slate-500">/ {FASTING_GOAL} {t('widget.nutrition.hrs')}</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 w-full">
            {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((meal) => {
              const keys = ['widget.nutrition.breakfast', 'widget.nutrition.lunch', 'widget.nutrition.dinner', 'widget.nutrition.snack'];
              const idx = ['Breakfast', 'Lunch', 'Dinner', 'Snack'].indexOf(meal);
              return (
                <button
                  key={meal}
                  onClick={() => handleLogMeal(meal)}
                  className="flex flex-col items-center justify-center p-4 rounded-xl transition-all group bg-slate-50 border border-slate-200 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600"
                >
                  <span className="text-sm font-semibold text-slate-600 group-hover:text-orange-600 transition-colors">+ {t(keys[idx])}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
