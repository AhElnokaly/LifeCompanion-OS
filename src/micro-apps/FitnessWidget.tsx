import React, { useState, useEffect } from 'react';
import { db } from '../core/db';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { Activity, Play, Square, Flame } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps, WidgetRegistry } from '../core/WidgetRegistry';

// +++ أضيف بناءً على طلبك +++
export const FitnessWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { triggerHydrationNeed } = useEcosystemStore();
  const { performanceMode } = useSettingsStore();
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

  const containerClass = lite
    ? "p-5 flex flex-col h-full bg-lime-900/30 rounded-2xl relative overflow-hidden border border-lime-500/20"
    : "p-5 flex flex-col h-full bg-lime-900/30 backdrop-blur-xl rounded-2xl relative overflow-hidden transition-all duration-500 shadow-lg border border-lime-500/20";

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Activity size={16} className={isWorkingOut ? "text-lime-400 animate-pulse" : "text-slate-400"} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${isWorkingOut ? 'text-lime-400' : 'text-slate-300'}`}>
              {formatTime(elapsedSeconds)}
            </div>
          </div>
          <button
            onClick={isWorkingOut ? stopWorkout : startWorkout}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isWorkingOut 
                ? lite ? 'bg-rose-500 text-white' : 'bg-rose-500/20 text-rose-400 border border-rose-500/50' 
                : lite ? 'bg-lime-500 text-white' : 'bg-lime-400/20 text-lime-400 border border-lime-400/50'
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
        <h3 className="text-slate-200 font-semibold flex items-center gap-2">
          <Activity size={18} className="text-lime-400" />
          Fitness
        </h3>
        {isWorkingOut && (
          <span className="flex items-center gap-1 text-xs font-bold text-lime-400 bg-lime-400/10 px-2 py-1 rounded-full animate-pulse">
            <Flame size={12} /> Active
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {showRating ? (
          <div className="w-full flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <h4 className="text-sm font-medium text-slate-300 mb-4">Rate Intensity</h4>
            <div className="grid grid-cols-3 gap-2 w-full">
              {['Light', 'Moderate', 'Intense'].map((intensity, idx) => {
                const colors = lite 
                  ? ['bg-emerald-600 text-white', 'bg-amber-600 text-white', 'bg-rose-600 text-white']
                  : ['text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20', 'text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20', 'text-rose-400 bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20'];
                return (
                  <button
                    key={intensity}
                    onClick={() => logWorkout(intensity)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${colors[idx]}`}
                  >
                    <span className="text-xs font-bold">{intensity}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <div className={`text-5xl font-mono font-black tracking-tight mb-8 transition-colors duration-500 ${isWorkingOut ? (lite ? 'text-lime-400' : 'text-lime-400 drop-shadow-[0_0_15px_rgba(163,230,53,0.3)]') : 'text-slate-500'}`}>
              {formatTime(elapsedSeconds)}
            </div>
            
            <button
              onClick={isWorkingOut ? stopWorkout : startWorkout}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
                isWorkingOut 
                  ? lite ? 'bg-rose-500 text-white' : 'bg-rose-500/20 text-rose-400 border border-rose-500/50 hover:bg-rose-500/30 shadow-[0_0_20px_rgba(244,63,94,0.3)]' 
                  : lite ? 'bg-lime-500 text-white' : 'bg-lime-400/20 text-lime-400 border border-lime-400/50 hover:bg-lime-400/30 shadow-[0_0_20px_rgba(163,230,53,0.2)]'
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

