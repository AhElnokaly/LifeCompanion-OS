import React from 'react';
import { motion } from 'motion/react';
import { Home, Plus, Settings } from 'lucide-react';
import { useStore, Tab } from '../store/useStore';
import { useTranslation } from '../store/useTranslation';

const NavItem = ({ tab, icon: Icon, label, currentTab, setCurrentTab, t }: { tab: Tab, icon: any, label: string, currentTab: Tab, setCurrentTab: (tab: Tab) => void, t: any }) => {
  const isActive = currentTab === tab;
  
  if (tab === 'add') {
    return (
      <div className="relative -top-6">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentTab('add')}
          className="w-16 h-16 bg-[#10B981] text-white rounded-full shadow-[0_10px_25px_rgba(16,185,129,0.4)] flex items-center justify-center border-4 border-[#0F172A] z-50"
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
          className={`transition-all duration-300 ${isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-slate-300'}`}
        />
        {isActive && (
          <motion.div 
            layoutId="nav-indicator"
            className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0F172A]"
          />
        )}
      </div>
      <span className={`text-[10px] mt-1 font-bold tracking-tighter uppercase transition-colors ${isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-slate-300'}`}>
        {label}
      </span>
    </button>
  );
};

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, activeApp } = useStore();
  const { t } = useTranslation();

  // Hide bottom nav if an app is active (full screen mode)
  if (activeApp) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 pb-safe bg-[#0F172A]">
      {/* Dark Background */}
      <div className="absolute inset-0 bg-[#0F172A] border-t border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]" />
      
      <div className="relative flex justify-around items-center h-20 px-4 max-w-lg mx-auto">
        <NavItem tab="home" icon={Home} label={t('tab.default.title')} currentTab={currentTab} setCurrentTab={setCurrentTab} t={t} />
        <NavItem tab="add" icon={Plus} label={t('nav.add')} currentTab={currentTab} setCurrentTab={setCurrentTab} t={t} />
        <NavItem tab="settings" icon={Settings} label={t('tab.settings.title')} currentTab={currentTab} setCurrentTab={setCurrentTab} t={t} />
      </div>
    </div>
  );
};

