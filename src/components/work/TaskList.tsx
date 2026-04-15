// src/components/work/TaskList.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Circle, Clock, MoreVertical, Plus, Trash2, Heart, Flag, Calendar } from 'lucide-react';
import { db, PDFTask } from '../../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from '../../store/useTranslation';
import { softDelete } from '../../core/archive';

interface TaskListProps {
  projectId?: number | null;
}

export const TaskList: React.FC<TaskListProps> = ({ projectId }) => {
  const { t } = useTranslation();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', niyyah: '', priority: 'mustahabb' });
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');

  const tasks = useLiveQuery(
    () => {
      // Note: We are ignoring projectId for now since pdf_tasks doesn't have it by default in the schema,
      // but if we wanted to link them, we'd need to add it. For now, just show all active tasks.
      return db.pdf_tasks
        .filter(t => t.deleted_at === null)
        .reverse()
        .sortBy('created_at');
    },
    []
  ) || [];

  const filteredTasks = tasks.filter(task => {
    if (filterStatus === 'pending' && task.is_completed === 1) return false;
    if (filterStatus === 'completed' && task.is_completed === 0) return false;
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
    return true;
  });

  const handleToggleTask = async (task: PDFTask) => {
    await db.pdf_tasks.update(task.id!, { 
      is_completed: task.is_completed === 1 ? 0 : 1,
      completed_at: task.is_completed === 1 ? null : Date.now()
    });
  };

  const handleDeleteTask = async (id: number) => {
    await softDelete('pdf_tasks', id);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    await db.pdf_tasks.add({
      title: newTask.title,
      niyyah: newTask.niyyah || null,
      priority: newTask.priority,
      due_date: null,
      due_hijri: null,
      is_recurring: 0,
      recurrence: null,
      is_completed: 0,
      completed_at: null,
      sort_order: 0,
      created_at: Date.now(),
      deleted_at: null
    });

    setNewTask({ title: '', niyyah: '', priority: 'mustahabb' });
    setShowAddForm(false);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'fard': return 'text-rose-500 bg-rose-50 border-rose-100';
      case 'sunnah': return 'text-emerald-500 bg-emerald-50 border-emerald-100';
      case 'mustahabb': return 'text-blue-500 bg-blue-50 border-blue-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-100';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'fard': return 'Fard (Obligatory)';
      case 'sunnah': return 'Sunnah (Recommended)';
      case 'mustahabb': return 'Mustahabb (Desirable)';
      default: return 'Mubah (Permissible)';
    }
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 px-2">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
          {projectId ? t('work.projectTasks') : t('work.allTasks')}
        </h3>
        <button 
          onClick={() => setShowAddForm(true)}
          className="p-2 bg-[#1565C0] text-white rounded-xl transition-colors shadow-md shadow-blue-500/20"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Add Task Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            onSubmit={handleAddTask}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <input 
              type="text" 
              placeholder="Task Title..." 
              value={newTask.title}
              onChange={e => setNewTask({...newTask, title: e.target.value})}
              className="w-full text-sm font-bold text-slate-800 placeholder-slate-400 border-none focus:ring-0 p-0 mb-3"
              autoFocus
            />
            <div className="flex items-center gap-2 mb-3 bg-slate-50 p-2 rounded-xl">
              <Heart size={14} className="text-rose-400" />
              <input 
                type="text" 
                placeholder="Niyyah (Intention)..." 
                value={newTask.niyyah}
                onChange={e => setNewTask({...newTask, niyyah: e.target.value})}
                className="w-full text-xs font-medium text-slate-600 placeholder-slate-400 bg-transparent border-none focus:ring-0 p-0"
              />
            </div>
            <div className="flex items-center justify-between">
              <select 
                value={newTask.priority}
                onChange={e => setNewTask({...newTask, priority: e.target.value})}
                className="text-xs font-bold text-slate-600 bg-slate-100 border-none rounded-lg py-1.5 px-3 focus:ring-0 cursor-pointer"
              >
                <option value="fard">Fard (Obligatory)</option>
                <option value="sunnah">Sunnah (Recommended)</option>
                <option value="mustahabb">Mustahabb (Desirable)</option>
                <option value="mubah">Mubah (Permissible)</option>
              </select>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setShowAddForm(false)} className="text-xs font-bold text-slate-400 px-3 py-1.5">Cancel</button>
                <button type="submit" className="text-xs font-bold text-white bg-[#1565C0] px-4 py-1.5 rounded-lg shadow-sm">Save</button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col gap-2 mb-4 px-2">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
          {['all', 'pending', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status as any)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                filterStatus === status 
                  ? 'bg-slate-800 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? t('work.allTasks') || 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
          {['all', 'fard', 'sunnah', 'mustahabb', 'mubah'].map(priority => (
            <button
              key={priority}
              onClick={() => setFilterPriority(priority)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                filterPriority === priority 
                  ? 'bg-[#1565C0] text-white shadow-md shadow-blue-500/20' 
                  : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
              }`}
            >
              {priority === 'all' ? 'All Priorities' : priority.charAt(0).toUpperCase() + priority.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3 pb-20">
        {filteredTasks.length === 0 && !showAddForm ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300">
            <CheckCircle2 size={48} className="opacity-20 mb-4" />
            <p className="text-xs font-bold uppercase tracking-widest">{t('work.noTasks')}</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <motion.div 
              key={task.id} 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-start gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group ${
                task.is_completed === 1 ? 'opacity-60 bg-slate-50' : ''
              }`}
            >
              <button 
                onClick={() => handleToggleTask(task)}
                className={`mt-0.5 transition-colors ${task.is_completed === 1 ? 'text-emerald-500' : 'text-slate-300 hover:text-blue-500'}`}
              >
                {task.is_completed === 1 ? <CheckCircle2 size={24} /> : <Circle size={24} />}
              </button>
              
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-black text-slate-800 truncate tracking-tight ${
                  task.is_completed === 1 ? 'line-through text-slate-400' : ''
                }`}>
                  {task.title}
                </h4>
                
                {task.niyyah && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <Heart size={10} className="text-rose-400" />
                    <span className="text-[10px] font-medium text-slate-500 italic truncate">
                      "{task.niyyah}"
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${getPriorityColor(task.priority)}`}>
                    {getPriorityLabel(task.priority)}
                  </span>
                  
                  {task.due_date && (
                    <div className="flex items-center gap-1 text-slate-400">
                      <Calendar size={10} />
                      <span className="text-[8px] font-bold uppercase tracking-widest">{new Date(task.due_date).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

              <button 
                onClick={() => handleDeleteTask(task.id!)}
                className="text-slate-300 hover:text-rose-500 transition-colors p-1 opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
