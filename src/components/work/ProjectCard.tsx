// src/components/work/ProjectCard.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';
import { motion } from 'motion/react';
import { MoreVertical, CheckCircle2, Clock } from 'lucide-react';
import { Project, db } from '../../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from '../../store/useTranslation';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
  const tasks = useLiveQuery(() => db.tasks.where('projectId').equals(project.id!).toArray()) || [];
  const { t } = useTranslation();
  
  const completedTasks = tasks.filter(t => t.isCompleted).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all cursor-pointer group relative overflow-hidden"
    >
      {/* Background Accent */}
      <div 
        className="absolute top-0 right-0 w-32 h-32 opacity-[0.03] -mr-10 -mt-10 rounded-full"
        style={{ backgroundColor: project.color }}
      />

      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {project.status === 'active' ? t('work.inProgress') : t('work.completed')}
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight leading-tight group-hover:text-[#1565C0] transition-colors">
            {project.title}
          </h3>
        </div>
        <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
          <MoreVertical size={16} className="text-slate-300" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('work.progress')}</span>
          <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">{progress}%</span>
        </div>
        <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full rounded-full shadow-sm"
            style={{ backgroundColor: project.color }}
          />
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
        <div className="flex -space-x-2">
          {/* Placeholder for team members or icons */}
          <div className="w-6 h-6 rounded-full bg-blue-50 border-2 border-white flex items-center justify-center">
            <span className="text-[8px] font-black text-blue-600">AE</span>
          </div>
          <div className="w-6 h-6 rounded-full bg-emerald-50 border-2 border-white flex items-center justify-center">
            <span className="text-[8px] font-black text-emerald-600">JD</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <CheckCircle2 size={12} className="text-emerald-500" />
            <span className="text-[10px] font-black text-slate-400">{completedTasks}/{totalTasks}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={12} className="text-amber-500" />
            <span className="text-[10px] font-black text-slate-400">2d left</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
