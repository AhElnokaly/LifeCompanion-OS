import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Circle, CheckSquare, Trash2 } from 'lucide-react';
import { db, GlobalEvent } from '../core/db';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSettingsStore } from '../store/useSettingsStore';
import { MicroAppProps } from '../core/WidgetRegistry';
import { useTranslation } from '../store/useTranslation';

export const TaskWidget: React.FC<MicroAppProps> = ({ mode = 'expanded', isLiteMode }) => {
  const { setActiveTask, activeTaskId } = useEcosystemStore();
  const { performanceMode } = useSettingsStore();
  const { t } = useTranslation();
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

  const handleArchive = async (task: GlobalEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(t('archive.confirmArchive'))) {
      try {
        const now = Date.now();
        await db.archive.add({
          original_id: task.id!,
          entity_type: 'task',
          data_snapshot: JSON.stringify(task),
          archived_at: now,
          auto_delete_at: now + (30 * 24 * 60 * 60 * 1000), // 30 days
          restored_at: null
        });
        await db.globalEvents.delete(task.id!);
        if (activeTaskId === task.id) {
          setActiveTask(null, null);
        }
      } catch (error) {
        console.error("Failed to archive task:", error);
      }
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3: return 'text-rose-500 bg-rose-50';
      case 2: return 'text-amber-500 bg-amber-50';
      default: return 'text-emerald-500 bg-emerald-50';
    }
  };

  const containerClass = "p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500 bg-white border border-slate-100 rounded-2xl shadow-sm";

  if (mode === 'compact') {
    const pendingCount = tasks?.length || 0;
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <CheckSquare size={16} className="text-blue-500" />
            <div className="text-lg font-mono font-bold tracking-tighter text-slate-800">
              {pendingCount}
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {t('widget.task.title')}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <h3 className="text-slate-800 font-semibold mb-4 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <CheckSquare size={18} className="text-blue-500" />
          {t('widget.task.today')}
        </span>
        <span className="text-xs bg-slate-100 px-2 py-1 rounded-full text-slate-500 font-medium">
          {tasks?.length || 0} {t('widget.task.pending')}
        </span>
      </h3>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {tasks?.length === 0 ? (
          <div className="text-center text-slate-400 text-sm py-4">{t('widget.task.noTasks')}</div>
        ) : (
          tasks?.map(task => {
            const isExpanded = expandedTaskId === task.id;
            const isActive = activeTaskId === task.id;
            const estimated = task.pomodorosEstimated || 3;
            const completed = task.pomodorosCompleted || 0;

            const itemClass = `p-3 rounded-xl transition-all cursor-pointer border ${isActive ? 'bg-blue-50 border-blue-200' : isExpanded ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-100 hover:border-slate-300 shadow-sm'}`;

            return (
              <div 
                key={task.id}
                onClick={() => handleTaskClick(task.id!)}
                className={itemClass}
              >
                <div className="flex items-center gap-3">
                  <button onClick={(e) => handleToggleComplete(task, e)} className="text-slate-300 hover:text-emerald-500 transition-colors">
                    <Circle size={20} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-blue-600' : 'text-slate-700'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getPriorityColor(task.priority)}`}>
                        {task.priority === 3 ? t('widget.task.high') : task.priority === 2 ? t('widget.task.med') : t('widget.task.low')}
                      </span>
                      <span className="text-slate-300 text-[10px]">•</span>
                      <span className="text-slate-500 text-[10px] flex items-center gap-1 font-medium">
                        🔴 {completed}/{estimated}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expanded Action Area */}
                {isExpanded && !isActive && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex justify-end gap-2">
                    <button
                      onClick={(e) => handleArchive(task, e)}
                      className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl transition-colors bg-rose-50 text-rose-500 hover:bg-rose-100"
                      title={t('archive.title')}
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      onClick={(e) => handleStartWorking(task, e)}
                      className="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-colors bg-blue-500 text-white hover:bg-blue-600 shadow-sm"
                    >
                      <Play size={14} fill="currentColor" />
                      {t('widget.task.start')}
                    </button>
                  </div>
                )}
                
                {isActive && (
                  <div className="mt-3 pt-3 border-t border-blue-100 flex justify-end">
                    <span className="text-xs font-bold text-blue-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                      {t('widget.task.active')}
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
