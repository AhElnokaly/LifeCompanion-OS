// src/components/WorkManager.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Briefcase, CheckCircle2, Clock, MoreVertical, LayoutGrid, List } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Project } from '../core/db';
import { ProjectCard } from './work/ProjectCard';
import { TaskList } from './work/TaskList';
import { HubWidgetSection } from './HubWidgetSection';
import { useTranslation } from '../store/useTranslation';

export const WorkManager: React.FC = () => {
  const [activeView, setActiveView] = useState<'PROJECTS' | 'TASKS'>('TASKS');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const { t } = useTranslation();

  const projects = useLiveQuery(() => db.projects.toArray()) || [];
  const tasks = useLiveQuery(() => db.pdf_tasks.filter(t => t.deleted_at === null).toArray()) || [];

  const stats = {
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    tasksTodo: tasks.filter(t => t.is_completed === 0).length
  };

  const handleAddProject = async () => {
    await db.projects.add({
      title: t('work.newProject'),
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
          { label: t('work.active'), value: stats.active, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: t('work.done'), value: stats.completed, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: t('work.tasks'), value: stats.tasksTodo, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' }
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
          <LayoutGrid size={14} /> {t('work.projects')}
        </button>
        <button 
          onClick={() => setActiveView('TASKS')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all ${
            activeView === 'TASKS' ? 'bg-[#1565C0] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <List size={14} /> {t('work.allTasks')}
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
                  <p className="text-xs font-bold uppercase tracking-widest">{t('work.noProjects')}</p>
                  <button 
                    onClick={handleAddProject}
                    className="mt-4 text-[#1565C0] text-[10px] font-black uppercase tracking-widest border-b-2 border-blue-100 pb-1"
                  >
                    {t('work.createFirstProject')}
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
              className="h-full"
            >
              <TaskList />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8">
          <HubWidgetSection widgetIds={['pomodoro', 'focus-sounds', 'time-tracker']} title={t('work.focusApps')} />
        </div>
      </div>

      {/* Project Detail Overlay */}
      <AnimatePresence>
        {selectedProjectId && (
          <motion.div 
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            className="absolute inset-0 bg-[#F8FAFC] z-50 flex flex-col"
          >
            <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between">
              <button 
                onClick={() => setSelectedProjectId(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest"
              >
                {t('common.back')}
              </button>
              <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                {projects.find(p => p.id === selectedProjectId)?.title}
              </h2>
              <button className="text-slate-400 hover:text-slate-600">
                <MoreVertical size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <TaskList projectId={selectedProjectId} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
