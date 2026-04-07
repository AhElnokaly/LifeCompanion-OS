// src/components/work/TaskList.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useState } from 'react';
import { motion, Reorder } from 'motion/react';
import { CheckCircle2, Circle, Clock, MoreVertical, Plus, Trash2 } from 'lucide-react';
import { db, Task } from '../../core/db';
import { useLiveQuery } from 'dexie-react-hooks';

interface TaskListProps {
  projectId?: number | null;
}

export const TaskList: React.FC<TaskListProps> = ({ projectId }) => {
  const tasks = useLiveQuery(
    () => {
      let query = db.tasks;
      if (projectId) {
        return query.where('projectId').equals(projectId).toArray();
      }
      return query.toArray();
    },
    [projectId]
  ) || [];

  const handleToggleTask = async (task: Task) => {
    await db.tasks.update(task.id!, { isCompleted: !task.isCompleted });
  };

  const handleDeleteTask = async (id: number) => {
    await db.tasks.delete(id);
  };

  const handleAddTask = async () => {
    await db.tasks.add({
      projectId: projectId || undefined,
      title: 'New Task',
      isCompleted: false,
      priority: 1,
      pomodorosEstimated: 1,
      pomodorosCompleted: 0
    });
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 px-2">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
          {projectId ? 'Project Tasks' : 'All Tasks'}
        </h3>
        <button 
          onClick={handleAddTask}
          className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-[#1565C0]"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3 pb-20">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300">
            <CheckCircle2 size={48} className="opacity-20 mb-4" />
            <p className="text-xs font-bold uppercase tracking-widest">No tasks found</p>
          </div>
        ) : (
          tasks.map(task => (
            <motion.div 
              key={task.id} 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group ${
                task.isCompleted ? 'opacity-60' : ''
              }`}
            >
              <button 
                onClick={() => handleToggleTask(task)}
                className={`transition-colors ${task.isCompleted ? 'text-emerald-500' : 'text-slate-300 hover:text-blue-500'}`}
              >
                {task.isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
              </button>
              
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-black text-slate-800 truncate uppercase tracking-tight ${
                  task.isCompleted ? 'line-through text-slate-400' : ''
                }`}>
                  {task.title}
                </h4>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1">
                    <Clock size={10} className="text-slate-400" />
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                      {task.pomodorosCompleted}/{task.pomodorosEstimated} Poms
                    </span>
                  </div>
                  {task.priority === 3 && (
                    <span className="text-[8px] font-black text-red-500 bg-red-50 px-2 py-0.5 rounded-full uppercase tracking-widest">High</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleDeleteTask(task.id!)}
                  className="p-2 hover:bg-red-50 rounded-xl transition-colors text-red-400"
                >
                  <Trash2 size={16} />
                </button>
                <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-300">
                  <MoreVertical size={16} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
