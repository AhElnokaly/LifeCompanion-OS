import React, { useState, useEffect } from 'react';
import { Droplets, Plus } from 'lucide-react';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

// +++ أضيف بناءً على طلبك +++
export const WaterWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { isBreakTime, hydrationTrigger } = useEcosystemStore();
  const { performanceMode } = useSettingsStore();
  const [isPostWorkout, setIsPostWorkout] = useState(false);
  const GOAL = 2000; // 2000ml goal

  const lite = isLiteMode || performanceMode === 'lite';

  useEffect(() => {
    if (hydrationTrigger > 0) {
      setIsPostWorkout(true);
      const timer = setTimeout(() => setIsPostWorkout(false), 10000); // 10 seconds
      return () => clearTimeout(timer);
    }
  }, [hydrationTrigger]);

  const isHighlighted = isBreakTime || isPostWorkout;

  // Fetch today's water intake events
  const waterEvents = useLiveQuery(
    () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      return db.globalEvents
        .where('sourceApp')
        .equals('water-intake')
        .filter(event => event.startTime >= today.getTime())
        .toArray();
    }
  );

  // Calculate total water intake
  const waterIntake = waterEvents?.reduce((total, event) => {
    // Try to extract number from title (e.g., "Drink 250ml water")
    const match = event.title.match(/(\d+)\s*ml/i);
    if (match && match[1]) {
      return total + parseInt(match[1], 10);
    }
    // Default to 250ml if no amount specified but it's a water event
    return total + 250;
  }, 0) || 0;

  const addWater = async (amount: number) => {
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    try {
      await db.globalEvents.add({
        title: `Drink ${amount}ml water`,
        startTime: Date.now(),
        sourceApp: 'water-intake',
        duration: 5,
        isCompleted: true,
        priority: 1
      });
    } catch (error) {
      console.error("Failed to add water:", error);
    }
  };

  const progress = Math.min((waterIntake / GOAL) * 100, 100);

  const containerClass = lite
    ? `p-5 flex flex-col h-full rounded-2xl bg-sky-900/30 border border-sky-500/20 ${isHighlighted ? 'border-sky-500' : ''}`
    : `p-5 flex flex-col h-full transition-all duration-700 rounded-2xl bg-sky-900/30 backdrop-blur-xl shadow-lg border border-sky-500/20 ${
        isHighlighted ? 'ring-2 ring-inset ring-[#38BDF8] bg-[#38BDF8]/10 shadow-[inset_0_0_20px_rgba(56,189,248,0.2)] animate-pulse' : ''
      }`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Droplets size={16} className={isHighlighted ? "text-[#38BDF8] animate-bounce" : "text-slate-400"} />
            <div className={`text-lg font-mono font-bold tracking-tighter ${isHighlighted ? 'text-[#38BDF8]' : 'text-slate-300'}`}>
              {Math.round(progress)}%
            </div>
          </div>
          <button
            onClick={() => addWater(250)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              lite ? 'bg-[#38BDF8] text-white' : 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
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
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className={`font-semibold flex items-center gap-2 transition-colors duration-500 ${
          isHighlighted ? 'text-[#38BDF8]' : 'text-slate-200'
        }`}>
          <Droplets size={18} className={isHighlighted ? 'animate-bounce' : ''} />
          {isPostWorkout ? 'Great workout! Replenish your fluids now 💧' : isBreakTime ? 'Great focus! Hydrate now 💧' : 'Water Tracker'}
        </h3>
        <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-full">
          {waterIntake} / {GOAL} ml
        </span>
      </div>

      {/* Progress Bar (Wave Style) */}
      <div className="flex-1 relative w-full bg-slate-800/50 rounded-2xl overflow-hidden mb-6 flex items-end">
        {/* The Wave */}
        <div 
          className={`w-full transition-all duration-1000 ease-in-out relative ${lite ? 'bg-sky-500' : 'bg-gradient-to-t from-blue-600 to-[#38BDF8]'}`}
          style={{ height: `${progress}%` }}
        >
          {/* Wave SVG Overlay for visual effect */}
          {!lite && (
            <div className="absolute top-0 left-0 w-full h-4 overflow-hidden -mt-3.5 opacity-50">
              <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-[200%] h-full animate-[wave_10s_linear_infinite]">
                <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="currentColor" className="text-slate-800/50"></path>
              </svg>
            </div>
          )}
        </div>
        
        {/* Percentage Text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold text-white drop-shadow-md">
            {Math.round(progress)}%
          </span>
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => addWater(100)}
          className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors text-sm font-semibold"
        >
          <Plus size={16} /> 100ml
        </button>
        <button
          onClick={() => addWater(250)}
          className={`flex-1 flex items-center justify-center gap-1 py-3 rounded-xl transition-colors text-sm font-semibold ${
            lite ? 'bg-sky-500 text-white hover:bg-sky-400' : 'bg-[#38BDF8]/10 text-[#38BDF8] hover:bg-[#38BDF8]/20 border border-[#38BDF8]/20'
          }`}
        >
          <Plus size={16} /> 250ml
        </button>
      </div>

      {/* Wave Animation Keyframes */}
      {!lite && (
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes wave {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}} />
      )}
    </div>
  );
};
