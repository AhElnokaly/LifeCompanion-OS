import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Circle, CheckSquare } from 'lucide-react';
import { db, GlobalEvent } from '../core/db';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';

// +++ أضيف بناءً على طلبك +++
export const TaskWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { setActiveTask, activeTaskId } = useEcosystemStore();
  const { performanceMode } = useSettingsStore();
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);

  const lite = isLiteMode || performanceMode === 'lite';

  // Fetch tasks for today
  const tasks = useLiveQuery(
    () => db.globalEvents
      .where('sourceApp')
      .equals('work-manager')
      .filter(event => !event.isCompleted)
      .toArray()
  );

  const handleTaskClick = (id: number) => {
    setExpandedTaskId(prev => (prev === id ? null : id));
  };

  const handleStartWorking = (task: GlobalEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveTask(task.id!, task.title);
    
    // Smooth scroll to Work Manager
    const workWidget = document.getElementById('widget-work-manager');
    if (workWidget) {
      workWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleToggleComplete = async (task: GlobalEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    if (task.id) {
      await db.globalEvents.update(task.id, { isCompleted: !task.isCompleted });
      if (activeTaskId === task.id) {
        setActiveTask(null, null);
      }
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3: return 'text-rose-400';
      case 2: return 'text-amber-400';
      default: return 'text-emerald-400';
    }
  };

  const containerClass = lite
    ? "p-5 flex flex-col h-full rounded-2xl bg-blue-900/30 border border-blue-500/20"
    : "p-5 flex flex-col h-full transition-all duration-700 rounded-2xl bg-blue-900/30 backdrop-blur-xl shadow-lg border border-blue-500/20";

  if (mode === 'compact') {
    const pendingCount = tasks?.length || 0;
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <CheckSquare size={16} className="text-slate-400" />
            <div className="text-lg font-mono font-bold tracking-tighter text-slate-300">
              {pendingCount}
            </div>
          </div>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Tasks
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <h3 className="text-slate-200 font-semibold mb-4 flex items-center justify-between">
        <span>Today's Tasks</span>
        <span className="text-xs bg-slate-800 px-2 py-1 rounded-full text-slate-400">
          {tasks?.length || 0} pending
        </span>
      </h3>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
        {tasks?.length === 0 ? (
          <div className="text-center text-slate-500 text-sm py-4">No tasks for today. Add one!</div>
        ) : (
          tasks?.map(task => {
            const isExpanded = expandedTaskId === task.id;
            const isActive = activeTaskId === task.id;
            const estimated = task.pomodorosEstimated || 3;
            const completed = task.pomodorosCompleted || 0;

            const itemClass = lite
              ? `p-3 rounded-xl transition-all cursor-pointer border ${isActive ? 'bg-sky-900/50 border-sky-500/50' : isExpanded ? 'bg-slate-700 border-slate-600' : 'bg-slate-700/50 border-transparent hover:bg-slate-700'}`
              : `p-3 rounded-2xl transition-all cursor-pointer border ${isActive ? 'bg-[#38BDF8]/10 border-[#38BDF8]/30' : isExpanded ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-800/40 border-transparent hover:bg-slate-800/60'}`;

            return (
              <div 
                key={task.id}
                onClick={() => handleTaskClick(task.id!)}
                className={itemClass}
              >
                <div className="flex items-center gap-3">
                  <button onClick={(e) => handleToggleComplete(task, e)} className="text-slate-400 hover:text-emerald-400 transition-colors">
                    <Circle size={20} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-[#38BDF8]' : 'text-slate-200'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-bold ${getPriorityColor(task.priority)}`}>
                        {task.priority === 3 ? 'HIGH' : task.priority === 2 ? 'MED' : 'LOW'}
                      </span>
                      <span className="text-slate-500 text-[10px]">•</span>
                      <span className="text-slate-400 text-[10px] flex items-center gap-1">
                        🔴 {completed}/{estimated}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expanded Action Area */}
                {isExpanded && !isActive && (
                  <div className="mt-3 pt-3 border-t border-slate-700/50 flex justify-end">
                    <button
                      onClick={(e) => handleStartWorking(task, e)}
                      className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-colors ${
                        lite ? 'bg-sky-500 text-white hover:bg-sky-400' : 'bg-[#38BDF8] text-white hover:bg-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                      }`}
                    >
                      <Play size={14} fill="currentColor" />
                      Start Working
                    </button>
                  </div>
                )}
                
                {isActive && (
                  <div className="mt-3 pt-3 border-t border-[#38BDF8]/20 flex justify-end">
                    <span className="text-xs font-bold text-[#38BDF8] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse"></span>
                      Active Task
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
