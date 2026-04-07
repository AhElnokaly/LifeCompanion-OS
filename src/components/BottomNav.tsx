import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Briefcase, Plus, Moon, Wallet } from 'lucide-react';
import { useStore, Tab } from '../store/useStore';
import { useTranslation } from '../store/useTranslation';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab } = useStore();
  const { t } = useTranslation();

  const NavItem = ({ tab, icon: Icon, label }: { tab: Tab, icon: any, label: string }) => {
    const isActive = currentTab === tab;
    
    if (tab === 'add') {
      return (
        <div className="relative -top-6">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentTab('add')}
            className="w-16 h-16 bg-[#1565C0] text-white rounded-full shadow-[0_10px_25px_rgba(21,101,192,0.4)] flex items-center justify-center border-4 border-[#F8FAFC] z-50"
          >
            <Plus size={32} strokeWidth={3} />
          </motion.button>
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            {t('nav.add')}
          </span>
        </div>
      );
    }

    return (
      <button 
        onClick={() => setCurrentTab(tab)}
        className="flex flex-col items-center justify-center w-16 h-14 relative group"
      >
        <div className="relative">
          <Icon 
            size={24} 
            strokeWidth={isActive ? 2.5 : 2} 
            className={`transition-all duration-300 ${isActive ? 'text-[#1565C0]' : 'text-slate-400 group-hover:text-slate-600'}`}
          />
          {isActive && (
            <motion.div 
              layoutId="nav-indicator"
              className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"
            />
          )}
        </div>
        <span className={`text-[10px] mt-1 font-bold tracking-tighter uppercase transition-colors ${isActive ? 'text-[#1565C0]' : 'text-slate-400 group-hover:text-slate-600'}`}>
          {label}
        </span>
      </button>
    );
  };

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 pb-safe">
      {/* Glassmorphism Background */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-xl border-t border-slate-200/50 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]" />
      
      <div className="relative flex justify-around items-center h-20 px-4 max-w-lg mx-auto">
        <NavItem tab="calendar" icon={Calendar} label={t('nav.day')} />
        <NavItem tab="work" icon={Briefcase} label={t('nav.work')} />
        <NavItem tab="add" icon={Plus} label={t('nav.add')} />
        <NavItem tab="muslim" icon={Moon} label={t('nav.soul')} />
        <NavItem tab="finance" icon={Wallet} label={t('nav.wealth')} />
      </div>
    </div>
  );
};

