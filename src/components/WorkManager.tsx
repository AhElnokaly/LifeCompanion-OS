// src/components/WorkManager.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Briefcase, CheckCircle2, Clock, MoreVertical, LayoutGrid, List } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Project } from '../core/db';
import { ProjectCard } from './work/ProjectCard';
import { TaskList } from './work/TaskList';
import { HubWidgetSection } from './HubWidgetSection';

export const WorkManager: React.FC = () => {
  const [activeView, setActiveView] = useState<'PROJECTS' | 'TASKS'>('PROJECTS');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const projects = useLiveQuery(() => db.projects.toArray()) || [];
  const tasks = useLiveQuery(() => db.tasks.toArray()) || [];

  const stats = {
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    tasksTodo: tasks.filter(t => !t.isCompleted).length
  };

  const handleAddProject = async () => {
    await db.projects.add({
      title: 'New Project',
      color: '#1565C0',
      status: 'active',
      createdAt: Date.now()
    });
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden p-4 relative">
      {/* Stats Header */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Active', value: stats.active, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Done', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Tasks', value: stats.tasksTodo, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' }
        ].map((stat, i) => (
          <div key={i} className={`${stat.bg} p-3 rounded-2xl flex flex-col items-center justify-center border border-white/50 shadow-sm`}>
            <stat.icon size={16} className={stat.color} />
            <span className="text-lg font-black text-slate-800 mt-1">{stat.value}</span>
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* View Switcher */}
      <div className="flex bg-white rounded-2xl p-1 mb-6 border border-slate-100 shadow-sm">
        <button 
          onClick={() => setActiveView('PROJECTS')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'PROJECTS' ? 'bg-[#1565C0] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <LayoutGrid size={14} /> PROJECTS
        </button>
        <button 
          onClick={() => setActiveView('TASKS')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'TASKS' ? 'bg-[#1565C0] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <List size={14} /> ALL TASKS
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          {activeView === 'PROJECTS' ? (
            <motion.div 
              key="projects"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 gap-4"
            >
              {projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                  <Briefcase size={48} className="opacity-20 mb-4" />
                  <p className="text-xs font-bold uppercase tracking-widest">No projects yet</p>
                  <button 
                    onClick={handleAddProject}
                    className="mt-4 text-[#1565C0] text-[10px] font-black uppercase tracking-widest border-b-2 border-blue-100 pb-1"
                  >
                    Create your first project
                  </button>
                </div>
              ) : (
                projects.map(project => (
                  <ProjectCard 
                    key={project.id} 
                    project={project} 
                    onClick={() => setSelectedProjectId(project.id!)}
                  />
                ))
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="tasks"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <TaskList projectId={selectedProjectId} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Work Hub Widgets */}
        <HubWidgetSection widgetIds={['task-manager', 'focus-engine', 'quick-notes']} title="Work Apps" />
      </div>

      {/* FAB */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleAddProject}
        className="absolute bottom-6 right-6 w-14 h-14 bg-[#1565C0] text-white rounded-2xl shadow-2xl flex items-center justify-center hover:bg-[#0D47A1] transition-colors z-30 border-2 border-white/20"
      >
        <Plus size={28} strokeWidth={3} />
      </motion.button>
    </div>
  );
};
