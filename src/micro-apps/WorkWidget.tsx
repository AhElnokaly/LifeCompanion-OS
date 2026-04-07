import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Coffee, Brain } from 'lucide-react';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { db } from '../core/db';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps, WidgetRegistry } from '../core/WidgetRegistry';

// +++ أضيف بناءً على طلبك +++
export const WorkWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { activeTaskId, activeTaskTitle, isBreakTime, setBreakTime, setActiveTask } = useEcosystemStore();
  const { performanceMode } = useSettingsStore();
  
  const lite = isLiteMode || performanceMode === 'lite';
  
  const FOCUS_TIME = 25 * 60; // 25 minutes
  const BREAK_TIME = 5 * 60; // 5 minutes

  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: number | undefined;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  // Reset timer when active task changes
  useEffect(() => {
    if (activeTaskId) {
      setIsActive(false);
      setBreakTime(false);
      setTimeLeft(FOCUS_TIME);
    }
  }, [activeTaskId, setBreakTime]);

  const handleTimerComplete = async () => {
    setIsActive(false);
    
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    if (!isBreakTime) {
      // Focus session ended -> Update Pomodoro count
      if (activeTaskId) {
        try {
          const task = await db.globalEvents.get(activeTaskId);
          if (task) {
            await db.globalEvents.update(activeTaskId, {
              pomodorosCompleted: (task.pomodorosCompleted || 0) + 1
            });
            // Also log to workLogs
            await db.workLogs.add({
              date: new Date().toISOString().split('T')[0],
              task: task.title,
              pomodoros: 1
            });
          }
        } catch (error) {
          console.error("Failed to update pomodoro count:", error);
        }
      }
      
      // Inter-App Communication: Broadcast event
      WidgetRegistry.broadcastEvent('work-manager', { type: 'WORK_SESSION_ENDED', duration: 25 });
      
      // Transition to break
      setBreakTime(true);
      setTimeLeft(BREAK_TIME);
    } else {
      // Break ended -> Transition to focus
      setBreakTime(false);
      setTimeLeft(FOCUS_TIME);
    }
  };

  const toggleTimer = () => {
    if (!activeTaskId && !isBreakTime) return; // Need a task to start focus
    setIsActive(!isActive);
  };

  const stopTimer = () => {
    setIsActive(false);
    setBreakTime(false);
    setTimeLeft(FOCUS_TIME);
    setActiveTask(null, null);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = isBreakTime 
    ? ((BREAK_TIME - timeLeft) / BREAK_TIME) * 100 
    : ((FOCUS_TIME - timeLeft) / FOCUS_TIME) * 100;

  const containerClass = lite
    ? `p-5 flex flex-col items-center justify-center h-full rounded-b-2xl bg-indigo-900/30 border border-indigo-500/20 ${isBreakTime ? 'border-emerald-500' : ''}`
    : `p-5 flex flex-col items-center justify-center h-full transition-all duration-500 rounded-b-2xl bg-indigo-900/30 border border-indigo-500/20 ${isBreakTime ? 'ring-2 ring-inset ring-emerald-500 bg-emerald-500/10 shadow-[inset_0_0_30px_rgba(16,185,129,0.1)]' : ''}`;

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${isBreakTime ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
              {isBreakTime ? <Coffee size={16} /> : <Brain size={16} />}
            </div>
            <div className="text-lg font-mono font-bold tracking-tighter text-white">
              {formatTime(timeLeft)}
            </div>
          </div>
          <button
            onClick={toggleTimer}
            disabled={!activeTaskId && !isBreakTime}
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-50 ${
              isBreakTime ? 'bg-emerald-500' : 'bg-[#38BDF8]'
            }`}
          >
            {isActive ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-6">
        <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full ${
          isBreakTime ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
        }`}>
          {isBreakTime ? <Coffee size={14} /> : <Brain size={14} />}
          {isBreakTime ? 'BREAK TIME' : 'FOCUS MODE'}
        </div>
        
        {activeTaskTitle && (
          <div className="text-slate-400 text-xs truncate max-w-[120px]">
            {activeTaskTitle}
          </div>
        )}
      </div>

      {/* Circular Timer */}
      <div className="relative w-40 h-40 flex items-center justify-center mb-8">
        {/* Background Circle */}
        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r="76"
            stroke="currentColor"
            strokeWidth="4"
            fill="transparent"
            className="text-slate-800"
          />
          {/* Progress Circle */}
          {!lite && (
            <circle
              cx="80"
              cy="80"
              r="76"
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={477.5} // 2 * PI * 76
              strokeDashoffset={477.5 - (477.5 * progress) / 100}
              className={`transition-all duration-1000 ease-linear ${
                isBreakTime ? 'text-emerald-400' : 'text-[#38BDF8]'
              }`}
              style={{ strokeLinecap: 'round' }}
            />
          )}
          {lite && (
            <circle
              cx="80"
              cy="80"
              r="76"
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={477.5}
              strokeDashoffset={477.5 - (477.5 * progress) / 100}
              className={`${isBreakTime ? 'text-emerald-500' : 'text-[#38BDF8]'}`}
            />
          )}
        </svg>

        {/* Time Display */}
        <div className="text-center z-10">
          <div className="text-4xl font-bold tracking-tighter text-white font-mono">
            {formatTime(timeLeft)}
          </div>
          <div className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
            {isBreakTime ? 'Relax' : 'Work'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={stopTimer}
          disabled={!activeTaskId && !isBreakTime}
          className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Square size={20} fill="currentColor" />
        </button>
        
        <button
          onClick={toggleTimer}
          disabled={!activeTaskId && !isBreakTime}
          className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
            isBreakTime 
              ? lite ? 'bg-emerald-500' : 'bg-emerald-500 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20' 
              : lite ? 'bg-[#38BDF8]' : 'bg-[#38BDF8] hover:bg-sky-400 shadow-lg shadow-[#38BDF8]/20'
          }`}
        >
          {isActive ? (
            <Pause size={28} fill="currentColor" />
          ) : (
            <Play size={28} fill="currentColor" className="ml-1" />
          )}
        </button>
      </div>

      {!activeTaskId && !isBreakTime && (
        <div className="mt-6 text-xs text-slate-500 text-center max-w-[200px]">
          Select a task from the Task Manager to start focusing.
        </div>
      )}
    </div>
  );
};
