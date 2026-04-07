import React from 'react';
import { Menu, X, Palette, Clock, Globe, User } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useSettingsStore, ThemeMode } from '../store/useSettingsStore';

// +++ أضيف بناءً على طلبك +++
export const LeftSidebar: React.FC = () => {
  const { isLeftSidebarOpen, setLeftSidebarOpen } = useStore();
  const { themeMode, setThemeMode, clockType, setClockType, language, setLanguage } = useSettingsStore();

  const themes: { id: ThemeMode; label: string; color: string }[] = [
    { id: 'dynamic', label: 'Dynamic', color: 'bg-gradient-to-r from-blue-400 to-orange-400' },
    { id: 'dark', label: 'Dark', color: 'bg-slate-900' },
    { id: 'light', label: 'Light', color: 'bg-slate-100' },
    { id: 'pink', label: 'Pink', color: 'bg-pink-400' },
    { id: 'heart', label: 'Heart', color: 'bg-rose-500' },
    { id: 'bold', label: 'Bold', color: 'bg-black' },
    { id: 'metalic', label: 'Metalic', color: 'bg-gray-500' },
  ];

  return (
    <>
      {/* Floating Toggle Button (Left) */}
      <button
        onClick={() => setLeftSidebarOpen(true)}
        className="fixed top-24 left-0 bg-[#1E293B]/80 backdrop-blur-md p-2 rounded-r-xl text-[#38BDF8] z-40 shadow-lg border border-l-0 border-white/10 hover:bg-[#1E293B] transition-colors"
      >
        <User size={24} />
      </button>

      {/* Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isLeftSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setLeftSidebarOpen(false)}
      >
        {/* Sidebar Panel (Glassmorphism) */}
        <div
          className={`absolute top-0 left-0 w-80 h-full overflow-y-auto transition-transform duration-300 shadow-2xl ${
            isLeftSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.85)', // #0F172A at 85%
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          onClick={e => e.stopPropagation()}
        >
          <div className="p-6 flex justify-between items-center border-b border-white/10 sticky top-0 bg-[#0F172A]/90 z-10">
            <h2 className="text-lg font-bold text-[#F8FAFC]">Profile & Settings</h2>
            <button onClick={() => setLeftSidebarOpen(false)} className="text-[#94A3B8] hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>
          
          <div className="p-4 flex flex-col gap-6">
            
            {/* User Profile Section */}
            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-emerald-400 flex items-center justify-center text-white text-2xl font-bold shadow-inner">
                LC
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Life Companion</h3>
                <p className="text-sm text-slate-400">Smart Assistant</p>
              </div>
            </div>

            {/* Quick Settings Section */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Palette size={14} /> Themes & Modes
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {themes.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => setThemeMode(theme.id)}
                    className={`w-full aspect-square rounded-xl flex items-center justify-center border-2 transition-all ${
                      themeMode === theme.id ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                    } ${theme.color}`}
                    title={theme.label}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Clock size={14} /> Clock Style
              </h3>
              <div className="flex bg-white/5 rounded-xl p-1">
                <button
                  onClick={() => setClockType('digital')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${clockType === 'digital' ? 'bg-[#38BDF8] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  Digital
                </button>
                <button
                  onClick={() => setClockType('analog')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${clockType === 'analog' ? 'bg-[#38BDF8] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  Analog
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Globe size={14} /> Language
              </h3>
              <div className="flex bg-white/5 rounded-xl p-1">
                <button
                  onClick={() => setLanguage('en')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${language === 'en' ? 'bg-[#38BDF8] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  English
                </button>
                <button
                  onClick={() => setLanguage('ar')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${language === 'ar' ? 'bg-[#38BDF8] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  العربية
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};
