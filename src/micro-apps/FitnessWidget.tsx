import React, { useState, useEffect } from 'react';
import { db } from '../core/db';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { Activity, Play, Square, Flame } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps, WidgetRegistry } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export const FitnessWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { triggerHydrationNeed } = useEcosystemStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();
  const [isWorkingOut, setIsWorkingOut] = useState(false);
  const [workoutStartTime, setWorkoutStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showRating, setShowRating] = useState(false);

  const lite = isLiteMode || performanceMode === 'lite';

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWorkingOut && workoutStartTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const diff = now - workoutStartTime;
        setElapsedSeconds(Math.floor(diff / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkingOut, workoutStartTime]);

  const startWorkout = () => {
    if (navigator.vibrate) navigator.vibrate(50);
    setIsWorkingOut(true);
    setWorkoutStartTime(Date.now());
    setElapsedSeconds(0);
    setShowRating(false);
  };

  const stopWorkout = () => {
    if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
    setIsWorkingOut(false);
    setShowRating(true);
  };

  const logWorkout = async (intensity: string) => {
    if (navigator.vibrate) navigator.vibrate(50);
    
    try {
      const durationMins = Math.floor(elapsedSeconds / 60);
      await db.globalEvents.add({
        title: `Workout - ${intensity}`,
        startTime: workoutStartTime || Date.now(),
        duration: durationMins,
        sourceApp: 'fitness-health',
        isCompleted: true,
        priority: 1
      });
      
      // Also log to specific fitnessLogs table
      await db.fitnessLogs.add({
        date: new Date().toISOString().split('T')[0],
        exercise: `Workout - ${intensity}`,
        duration: durationMins
      });

      // Inter-App Communication: Broadcast event
      WidgetRegistry.broadcastEvent('fitness-health', { type: 'WORKOUT_ENDED', duration: durationMins, intensity });

      setShowRating(false);
      setWorkoutStartTime(null);
      setElapsedSeconds(0);
      // triggerHydrationNeed is now handled by the event listener in WaterWidget, but we can keep it here as a fallback or remove it.
      // Let's keep it for now or remove it since WaterWidget handles it.
      // Actually, removing it to prove inter-app communication works.
    } catch (error) {
      console.error("Failed to log workout:", error);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const containerClass = "p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500 bg-white border border-slate-100 rounded-2xl shadow-sm";

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Activity size={16} className={isWorkingOut ? "text-emerald-500 animate-pulse" : "text-slate-400"} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${isWorkingOut ? 'text-emerald-600' : 'text-slate-700'}`}>
              {formatTime(elapsedSeconds)}
            </div>
          </div>
          <button
            onClick={isWorkingOut ? stopWorkout : startWorkout}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isWorkingOut 
                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' 
                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
            }`}
          >
            {isWorkingOut ? <Square size={16} className="fill-current" /> : <Play size={18} className="fill-current ml-0.5" />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 font-semibold flex items-center gap-2">
          <Activity size={18} className="text-emerald-500" />
          {t('widget.fitness.title')}
        </h3>
        {isWorkingOut && (
          <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-full animate-pulse">
            <Flame size={12} /> {t('widget.fitness.active')}
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {showRating ? (
          <div className="w-full flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <h4 className="text-sm font-medium text-slate-700 mb-4">{t('widget.fitness.rate')}</h4>
            <div className="grid grid-cols-3 gap-2 w-full">
              {['Light', 'Moderate', 'Intense'].map((intensity, idx) => {
                const colors = ['text-emerald-600 bg-emerald-50 border-emerald-200 hover:bg-emerald-100', 'text-amber-600 bg-amber-50 border-amber-200 hover:bg-amber-100', 'text-rose-600 bg-rose-50 border-rose-200 hover:bg-rose-100'];
                const keys = ['widget.fitness.light', 'widget.fitness.moderate', 'widget.fitness.intense'];
                return (
                  <button
                    key={intensity}
                    onClick={() => logWorkout(intensity)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${colors[idx]}`}
                  >
                    <span className="text-xs font-bold">{t(keys[idx])}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <div className={`text-5xl font-mono font-black tracking-tight mb-8 transition-colors duration-500 ${isWorkingOut ? 'text-emerald-600' : 'text-slate-400'}`}>
              {formatTime(elapsedSeconds)}
            </div>
            
            <button
              onClick={isWorkingOut ? stopWorkout : startWorkout}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
                isWorkingOut 
                  ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 shadow-sm' 
                  : 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100 shadow-sm'
              }`}
            >
              {isWorkingOut ? <Square size={24} className="fill-current" /> : <Play size={28} className="fill-current ml-1" />}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

