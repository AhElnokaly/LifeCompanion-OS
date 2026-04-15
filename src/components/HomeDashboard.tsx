import React, { useState, useEffect } from 'react';
import { Info, Flame, CheckCircle2, Smile, ChevronRight, Moon, Calendar as CalendarIcon, Pill, Heart, Settings2, GripHorizontal, Eye, EyeOff, X, BookOpen, Timer } from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { useStore } from '../store/useStore';
import { useTranslation } from '../store/useTranslation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { MonthCalendar } from './calendar/MonthCalendar';
import { WeekView } from './calendar/WeekView';
import { DayView } from './calendar/DayView';
import { LifeScoreWidget } from './widgets/LifeScoreWidget';
import { AIInsightsWidget } from './widgets/AIInsightsWidget';
import { FocusTimerWidget } from './widgets/FocusTimerWidget';

interface WidgetConfig {
  id: string;
  visible: boolean;
}

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'focus', visible: true },
  { id: 'prayer', visible: true },
  { id: 'quran', visible: true },
  { id: 'azkar', visible: true },
  { id: 'habits', visible: true },
  { id: 'medications', visible: true },
  { id: 'cycle', visible: true },
  { id: 'finance', visible: true },
  { id: 'tasks', visible: true },
];

const WIDGET_META: Record<string, { title: string, icon: any, color: string }> = {
  focus: { title: 'Focus Timer', icon: Timer, color: 'text-indigo-400' },
  prayer: { title: 'Prayer', icon: Moon, color: 'text-[#10B981]' },
  quran: { title: 'Quran', icon: Moon, color: 'text-slate-400' },
  azkar: { title: 'Azkar', icon: Flame, color: 'text-orange-500' },
  habits: { title: 'Habits', icon: CheckCircle2, color: 'text-[#10B981]' },
  medications: { title: 'Medications', icon: Pill, color: 'text-blue-400' },
  cycle: { title: 'Cycle Tracking', icon: Heart, color: 'text-rose-400' },
  finance: { title: 'Finance', icon: Smile, color: 'text-yellow-400' },
  tasks: { title: 'Tasks', icon: CheckCircle2, color: 'text-[#10B981]' },
};

export const HomeDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<'DASHBOARD' | 'MONTH' | 'WEEK' | 'DAY'>('DASHBOARD');
  const { selectedDate, setSelectedDate, setActiveApp } = useStore();
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [infoApp, setInfoApp] = useState<string | null>(null);
  const [configApp, setConfigApp] = useState<string | null>(null);
  
  // Load widget configuration from local storage or use default
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() => {
    const saved = localStorage.getItem('dashboard_widgets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_WIDGETS;
      }
    }
    return DEFAULT_WIDGETS;
  });

  // Save widget configuration whenever it changes
  useEffect(() => {
    localStorage.setItem('dashboard_widgets', JSON.stringify(widgets));
  }, [widgets]);

  const toggleWidgetVisibility = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWidgets(widgets.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  };

  const WidgetControls = ({ appId, isVisible }: { appId: string, isVisible: boolean }) => (
    <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
      <button onClick={() => setInfoApp(appId)} className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-md transition-colors">
        <Info size={12} />
      </button>
      <button onClick={() => setConfigApp(appId)} className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-md transition-colors">
        <Settings2 size={12} />
      </button>
      <button onClick={() => toggleWidgetVisibility(appId)} className={`w-8 h-4 rounded-full transition-colors relative flex items-center px-0.5 ${isVisible ? 'bg-emerald-500' : 'bg-slate-500'}`}>
        <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isVisible ? 'translate-x-4' : 'translate-x-0'}`} />
      </button>
    </div>
  );

  // Fetch events for the calendar views
  const startOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const endOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59);
  const queryStart = new Date(startOfMonth);
  queryStart.setDate(queryStart.getDate() - 7);
  const queryEnd = new Date(endOfMonth);
  queryEnd.setDate(queryEnd.getDate() + 7);

  const events = useLiveQuery(
    () => db.globalEvents
      .where('startTime')
      .between(queryStart.getTime(), queryEnd.getTime())
      .toArray(),
    [selectedDate]
  ) || [];

  const quranState = useLiveQuery(() => db.quran_state.toCollection().first());

  const renderWidget = (widget: WidgetConfig) => {
    const meta = WIDGET_META[widget.id] || { title: widget.id, icon: Info, color: 'text-white' };
    const isWide = widget.id === 'finance' || widget.id === 'tasks';
    const aspectClass = isWide ? 'aspect-[2/1]' : 'aspect-square';

    if (!widget.visible) {
      return (
        <div key={widget.id} className={`relative ${isWide ? 'col-span-1' : ''}`}>
          <div className={`bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between ${aspectClass} border border-white/5 opacity-60 grayscale transition-all`}>
            <div className="flex justify-between items-start w-full">
               <div className="flex items-center gap-2">
                 <meta.icon size={16} className={meta.color} />
                 <span className="text-sm font-bold text-white">{meta.title}</span>
               </div>
               <WidgetControls appId={widget.id} isVisible={false} />
            </div>
            <div className="flex-1 flex items-center justify-center">
               <span className="text-xs font-bold tracking-widest uppercase text-slate-500">Disabled</span>
            </div>
          </div>
        </div>
      );
    }

    switch (widget.id) {
      case 'focus':
        return (
          <div key={widget.id} className="relative col-span-1">
            <FocusTimerWidget />
            <div className="absolute top-5 right-5 z-20">
              <WidgetControls appId={widget.id} isVisible={true} />
            </div>
          </div>
        );
      case 'prayer':
        return (
          <div key={widget.id} className="relative">
            <div 
              onClick={() => setActiveApp('muslim')}
              className="bg-gradient-to-br from-[#10B981] to-[#059669] rounded-3xl p-5 flex flex-col justify-between aspect-square shadow-lg relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl" />
              <div className="flex justify-between items-start relative z-10">
                <div className="flex items-center gap-2">
                  <Moon size={16} className="fill-white" />
                  <span className="text-sm font-bold">{t('muslim.prayerDhikr').split(' & ')[0] || 'Prayer'}</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="relative z-10">
                <h2 className="text-4xl font-bold tracking-tight mb-1">{t('prayer.fajr')}</h2>
                <div className="flex justify-between items-end text-sm font-medium opacity-90">
                  <span>{t('prayer.next')}: {t('prayer.fajr')}</span>
                  <span>min</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'quran':
        return (
          <div key={widget.id} className="relative">
            <div 
              onClick={() => setActiveApp('muslim')}
              className="bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between aspect-square border border-white/5 relative cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Moon size={16} className="text-slate-400" />
                  <span className="text-sm font-bold text-white">{t('muslim.quran')}</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-2">
                  <BookOpen size={24} className="text-[#10B981]" />
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Surah {quranState?.last_surah || 1}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ayah {quranState?.last_ayah || 1}</span>
              </div>
            </div>
          </div>
        );
      case 'azkar':
        return (
          <div key={widget.id} className="relative">
            <div 
              onClick={() => setActiveApp('muslim')}
              className="bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between aspect-square border border-white/5 cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Flame size={16} className="text-orange-500 fill-orange-500" />
                  <span className="text-sm font-bold text-white">Azkar</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div>
                <div className="flex justify-between items-end mb-2">
                  <h2 className="text-5xl font-bold tracking-tighter text-white">08</h2>
                  <svg width="40" height="20" viewBox="0 0 40 20" className="stroke-slate-500 fill-none stroke-2">
                    <path d="M0 20 L10 10 L20 15 L30 5 L40 0" />
                  </svg>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Morning azkar</span>
                  <Flame size={16} className="text-orange-500 fill-orange-500" />
                </div>
              </div>
            </div>
          </div>
        );
      case 'habits':
        return (
          <div key={widget.id} className="relative">
            <div 
              onClick={() => setActiveApp('muslim')}
              className="bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between aspect-square border border-white/5 cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#10B981]" />
                  <span className="text-sm font-bold text-white">Habits</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="space-y-3 flex-1">
                {[3.5, 2.5, 4.4].map((val, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[#10B981] flex items-center justify-center">
                      <CheckCircle2 size={10} className="text-[#1E293B]" />
                    </div>
                    <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-[#10B981]" style={{ width: `${(val/5)*100}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium w-6 text-right">{val}k</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'medications':
        return (
          <div key={widget.id} className="relative">
            <div 
              onClick={() => setActiveApp('medications')}
              className="bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between aspect-square border border-white/5 cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Pill size={16} className="text-blue-400" />
                  <span className="text-sm font-bold text-white">{t('widget.meds.title')}</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="flex flex-col justify-end flex-1 mt-4">
                <div className="flex items-center gap-3 mb-3 bg-white/5 p-2.5 rounded-2xl border border-white/5">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Pill size={14} className="text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xs font-bold text-white">Vitamin D</h4>
                    <p className="text-[10px] text-slate-400">After breakfast</p>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 border-slate-600" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">1 {t('widget.meds.left')}</span>
                  <ChevronRight size={14} className="text-slate-500" />
                </div>
              </div>
            </div>
          </div>
        );
      case 'cycle':
        return (
          <div key={widget.id} className="relative">
            <div 
              onClick={() => setActiveApp('cycle')}
              className="bg-gradient-to-br from-rose-500/20 to-pink-600/20 rounded-3xl p-5 flex flex-col justify-between aspect-square border border-rose-500/20 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div className="absolute -bottom-6 -right-6 opacity-10">
                <Heart size={100} className="fill-rose-500" />
              </div>
              <div className="flex justify-between items-start relative z-10">
                <div className="flex items-center gap-2">
                  <Heart size={16} className="text-rose-400 fill-rose-400" />
                  <span className="text-sm font-bold text-white">{t('widget.meds.cycle')}</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="relative z-10 flex flex-col items-center justify-center flex-1">
                <div className="relative flex items-center justify-center">
                  <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
                    <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(244, 63, 94, 0.2)" strokeWidth="6" />
                    <circle cx="40" cy="40" r="36" fill="none" stroke="#F43F5E" strokeWidth="6" strokeDasharray="226" strokeDashoffset="100" strokeLinecap="round" />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-2xl font-black text-white leading-none">14</span>
                    <span className="text-[9px] font-bold text-rose-300 uppercase tracking-widest mt-1">{t('calendar.day')}</span>
                  </div>
                </div>
                <span className="text-xs font-medium text-rose-200 mt-3 bg-rose-500/20 px-3 py-1 rounded-full">Fertile Window</span>
              </div>
            </div>
          </div>
        );
      case 'finance':
        return (
          <div key={widget.id} className="relative col-span-1">
            <div 
              onClick={() => setActiveApp('finance')}
              className="bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between aspect-square border border-white/5 cursor-pointer hover:scale-[1.02] transition-transform h-full"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#10B981] flex items-center justify-center">
                    <span className="text-white text-[10px] font-bold">+</span>
                  </div>
                  <span className="text-sm font-bold text-white">{t('tab.finance.title')}</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="flex-1 flex flex-col justify-end">
                <div className="flex justify-between items-end">
                  <Smile size={32} className="text-yellow-400 fill-yellow-400 mb-1" />
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-8 overflow-hidden relative">
                      <div className="w-16 h-16 rounded-full border-4 border-slate-700 absolute top-0" />
                      <div className="w-16 h-16 rounded-full border-4 border-[#10B981] border-b-transparent border-r-transparent absolute top-0 -rotate-45" />
                    </div>
                    <span className="text-xs font-medium text-slate-400 mt-2">Zakat</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'tasks':
        return (
          <div key={widget.id} className="relative col-span-1">
            <div 
              onClick={() => setActiveApp('work')}
              className="bg-[#1E293B] rounded-3xl p-5 flex flex-col justify-between aspect-square border border-white/5 cursor-pointer hover:scale-[1.02] transition-transform h-full"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#10B981]" />
                  <span className="text-sm font-bold text-white">{t('work.tasks')}</span>
                </div>
                <WidgetControls appId={widget.id} isVisible={true} />
              </div>
              <div className="flex-1 flex flex-col justify-end">
                <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-white truncate pr-2">Quick to-do</span>
                    <span className="text-[9px] font-bold bg-[#1565C0]/20 text-blue-400 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">Niyyah</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400 truncate">Al Mooh</span>
                    <ChevronRight size={14} className="text-slate-500 shrink-0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0F172A] text-white overflow-hidden font-sans">
      
      {/* Top Navigation Tabs */}
      <div className="px-4 pt-4 pb-2 flex-shrink-0 flex items-center gap-2">
        <div className="flex flex-1 p-1 bg-[#1E293B] rounded-2xl border border-white/5 relative">
          {(['DASHBOARD', 'MONTH', 'WEEK', 'DAY'] as const).map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              className={`flex-1 py-2.5 text-[10px] sm:text-xs font-bold tracking-widest transition-all relative z-10 ${
                activeView === view ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {view === 'DASHBOARD' ? t('tab.default.title') || 'HOME' : t(`calendar.${view.toLowerCase()}`)}
              {activeView === view && (
                <motion.div
                  layoutId="home-view-indicator"
                  className="absolute inset-0 bg-[#10B981] rounded-xl -z-10 shadow-lg"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          ))}
        </div>
        {activeView === 'DASHBOARD' && (
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${
              isEditing ? 'bg-[#10B981] text-white' : 'bg-[#1E293B] text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            <Settings2 size={18} />
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto pb-24 flex flex-col custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            {activeView === 'DASHBOARD' && (
              <div className="p-4 space-y-4">
                
                {/* Life Score & AI Insights */}
                {!isEditing && (
                  <div className="space-y-4 mb-4">
                    <LifeScoreWidget />
                    <AIInsightsWidget />
                  </div>
                )}

                {isEditing ? (
                  <div className="bg-[#1E293B] rounded-3xl p-4 border border-white/5">
                    <div className="mb-4 text-center text-sm text-slate-400">
                      Drag to reorder. Click eye icon to hide/show.
                    </div>
                    <Reorder.Group 
                      axis="y" 
                      values={widgets} 
                      onReorder={setWidgets} 
                      className="flex flex-col gap-3"
                      layoutScroll
                    >
                      {widgets.map(widget => {
                        const meta = WIDGET_META[widget.id] || { title: widget.id, icon: Info, color: 'text-white' };
                        return (
                          <Reorder.Item 
                            key={widget.id} 
                            value={widget} 
                            className="flex items-center justify-between bg-[#0F172A] p-4 rounded-2xl border border-white/5 shadow-sm"
                            whileDrag={{ scale: 1.02, zIndex: 50, backgroundColor: '#1E293B' }}
                          >
                            <div className="flex items-center gap-4">
                              <button 
                                onClick={(e) => toggleWidgetVisibility(widget.id, e)} 
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${widget.visible ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-white/5 text-slate-500'}`}
                              >
                                {widget.visible ? <Eye size={20} /> : <EyeOff size={20} />}
                              </button>
                              <div className={`flex items-center gap-3 ${!widget.visible ? 'opacity-50 grayscale' : ''}`}>
                                <div className={`w-8 h-8 rounded-full bg-white/5 flex items-center justify-center ${meta.color}`}>
                                  <meta.icon size={16} />
                                </div>
                                <span className="font-bold text-white">{meta.title}</span>
                              </div>
                            </div>
                            <div className="cursor-grab active:cursor-grabbing text-slate-500 p-2">
                              <GripHorizontal size={20} />
                            </div>
                          </Reorder.Item>
                        );
                      })}
                    </Reorder.Group>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {widgets.map(renderWidget)}
                  </div>
                )}
              </div>
            )}

            {activeView === 'MONTH' && <MonthCalendar events={events} />}
            {activeView === 'WEEK' && <WeekView events={events} />}
            {activeView === 'DAY' && <DayView events={events} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {infoApp && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setInfoApp(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1E293B] rounded-3xl p-6 w-full max-w-sm border border-white/10 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center ${WIDGET_META[infoApp]?.color}`}>
                    {React.createElement(WIDGET_META[infoApp]?.icon || Info, { size: 20 })}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{WIDGET_META[infoApp]?.title}</h3>
                    <p className="text-xs text-slate-400">Version 1.0.0</p>
                  </div>
                </div>
                <button onClick={() => setInfoApp(null)} className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                This micro-app is designed to help you manage your {WIDGET_META[infoApp]?.title.toLowerCase()} in alignment with Islamic principles.
              </p>
              <div className="space-y-2">
                <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold transition-colors">Report Issue</button>
                <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold transition-colors">Send Feedback</button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {configApp && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end"
            onClick={() => setConfigApp(null)}
          >
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-[#1E293B] rounded-t-[2rem] p-6 w-full border-t border-white/10 shadow-2xl pb-10"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-6" />
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">{WIDGET_META[configApp]?.title} Settings</h3>
                <button onClick={() => setConfigApp(null)} className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-sm text-slate-300">App-specific configuration will appear here.</p>
                </div>
                <button className="w-full py-3.5 bg-[#10B981] hover:bg-[#059669] text-white rounded-xl text-sm font-bold transition-colors shadow-lg shadow-emerald-500/20">
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
