import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cloud, Sun, RefreshCw, Briefcase, Moon as MoonIcon, Wallet, Calendar as CalendarIcon, Sparkles, Settings, Target, Clock } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useTranslation } from '../store/useTranslation';
import { getSkyPhase, SKY_PHASES } from '../themes/dynamic';
import { StarsCanvas, RainCanvas, SunComponent, MoonComponent } from '../layers/sky';
import { getMoonPhase } from '../utils/moonPhase';
import { TripleDateBar } from './TripleDateBar';
import { QuoteCard } from './QuoteCard';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';

export const DynamicHeader: React.FC = () => {
  const { currentTab } = useStore();
  const { t, language } = useTranslation();
  const [time, setTime] = useState(new Date());
  const [weather] = useState<'clear' | 'cloudy' | 'rain' | 'dust'>('clear');
  const [focusText, setFocusText] = useState('');
  const [isEditingFocus, setIsEditingFocus] = useState(false);
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const focusSetting = useLiveQuery(() => db.userSettings.get('daily_focus'));
  useEffect(() => {
    if (focusSetting) setFocusText(focusSetting.value);
  }, [focusSetting]);

  const saveFocus = () => {
    db.userSettings.put({ key: 'daily_focus', value: focusText });
    setIsEditingFocus(false);
  };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const todayEvents = useLiveQuery(
    () => db.globalEvents
      .where('startTime')
      .between(todayStart.getTime(), todayEnd.getTime())
      .toArray(),
    []
  ) || [];

  const completedEvents = todayEvents.filter(e => e.isCompleted).length;
  const totalEvents = todayEvents.length;
  const progress = totalEvents === 0 ? 0 : (completedEvents / totalEvents) * 100;

  const now = new Date().getTime();
  const nextEvent = todayEvents.filter(e => e.startTime > now && !e.isCompleted).sort((a, b) => a.startTime - b.startTime)[0];

  const phaseKey = getSkyPhase(time);
  const phase = SKY_PHASES[phaseKey];
  const moonPhase = getMoonPhase(time);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const timeDecimal = hours + minutes / 60;

  let sunPos = 0;
  let sunAlt = 0;
  if (timeDecimal >= 6 && timeDecimal <= 18) {
    sunPos = ((timeDecimal - 6) / 12) * 80 + 10;
    const progress = (timeDecimal - 6) / 12;
    sunAlt = Math.sin(progress * Math.PI) * 60 + 10;
  }

  let moonPos = 0;
  let moonAlt = 0;
  if (timeDecimal > 18 || timeDecimal < 6) {
    const nightTime = timeDecimal > 18 ? timeDecimal - 18 : timeDecimal + 6;
    moonPos = (nightTime / 12) * 80 + 10;
    const progress = nightTime / 12;
    moonAlt = Math.sin(progress * Math.PI) * 60 + 10;
  }

  const getTabInfo = () => {
    switch (currentTab) {
      case 'calendar': return { title: t('tab.calendar.title'), icon: CalendarIcon, subtitle: t('tab.calendar.subtitle') };
      case 'work': return { title: t('tab.work.title'), icon: Briefcase, subtitle: t('tab.work.subtitle') };
      case 'muslim': return { title: t('tab.muslim.title'), icon: MoonIcon, subtitle: t('tab.muslim.subtitle') };
      case 'finance': return { title: t('tab.finance.title'), icon: Wallet, subtitle: t('tab.finance.subtitle') };
      case 'settings': return { title: t('tab.settings.title'), icon: Settings, subtitle: t('tab.settings.subtitle') };
      default: return { title: t('tab.default.title'), icon: Sparkles, subtitle: t('tab.default.subtitle') };
    }
  };

  const tabInfo = getTabInfo();

  const getGreeting = () => {
    if (timeDecimal < 12) return t('header.goodMorning');
    if (timeDecimal < 18) return t('header.goodAfternoon');
    return t('header.goodEvening');
  };

  return (
    <div className="relative w-full flex flex-col">
      <div 
        className="relative w-full h-72 overflow-hidden transition-all duration-[3000ms] ease-in-out rounded-b-[3rem] shadow-2xl"
        style={{ background: phase.gradient }}
      >
        <StarsCanvas opacity={phase.starOpacity} count={phase.starCount} />
        {weather === 'rain' && <RainCanvas intensity={0.5} />}

        {phase.sunPosition !== undefined && timeDecimal >= 6 && timeDecimal <= 18 && (
          <SunComponent position={sunPos} altitude={sunAlt} color={phase.accentColor} />
        )}

        {phase.moonOpacity && (timeDecimal > 18 || timeDecimal < 6) && (
          <MoonComponent 
            phase={moonPhase} 
            position={moonPos} 
            altitude={moonAlt} 
            opacity={phase.moonOpacity} 
          />
        )}

        {/* Settings Button */}
        <button 
          onClick={() => useStore.getState().setCurrentTab('settings')}
          className={`absolute top-6 ${language === 'ar' ? 'left-6' : 'right-6'} z-30 p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-colors`}
          style={{ color: phase.textColor }}
        >
          <Settings size={20} className="opacity-80" />
        </button>

        <div className="relative z-10 flex flex-col h-full p-6 pt-10" style={{ color: phase.textColor }}>
          <div className="flex justify-between items-start">
            <AnimatePresence mode="wait">
              <motion.div 
                key={currentTab}
                initial={{ opacity: 0, x: language === 'ar' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: language === 'ar' ? -20 : 20 }}
                className="flex flex-col"
              >
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/10">
                    <tabInfo.icon size={24} className="opacity-90" />
                  </div>
                  <h1 className="text-2xl font-black tracking-tighter uppercase leading-none">{tabInfo.title}</h1>
                </div>
                <p className={`text-[9px] font-black tracking-[0.3em] uppercase opacity-50 ${language === 'ar' ? 'mr-[52px]' : 'ml-[52px]'}`}>
                  {tabInfo.subtitle} • {phaseKey.replace('_', ' ')}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-col items-end mt-2">
              <div className="text-5xl font-black tracking-tighter drop-shadow-2xl leading-none" dir="ltr">
                {time.toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </div>
              <div className="flex items-center gap-2 mt-1 opacity-50">
                <RefreshCw size={10} className="animate-spin-slow" />
                <span className="text-[9px] font-black uppercase tracking-widest">{t('header.synced')}</span>
              </div>
            </div>
          </div>

          {/* Dashboard Elements */}
          <div className="flex flex-col mt-auto mb-14 gap-3">
            
            {/* Daily Focus & Next Event */}
            <div className="flex justify-between items-end">
              <div className="flex flex-col gap-1 w-2/3">
                <span className="text-xs font-medium opacity-80 flex items-center gap-1">
                  {getGreeting()}
                </span>
                
                {isEditingFocus ? (
                  <input 
                    type="text" 
                    value={focusText}
                    onChange={(e) => setFocusText(e.target.value)}
                    onBlur={saveFocus}
                    onKeyDown={(e) => e.key === 'Enter' && saveFocus()}
                    autoFocus
                    className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm text-white placeholder-white/50 outline-none focus:bg-white/20 transition-all"
                    placeholder={t('header.focusPlaceholder')}
                  />
                ) : (
                  <div 
                    onClick={() => setIsEditingFocus(true)}
                    className="text-base font-black tracking-tight cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-2"
                  >
                    <Target size={14} className="opacity-70" />
                    {focusText || t('header.ready')}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col items-end text-right">
                <span className="text-[9px] font-bold uppercase tracking-widest opacity-60 mb-1">{t('header.nextEvent')}</span>
                {nextEvent ? (
                  <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-lg border border-white/10">
                    <Clock size={10} />
                    <span className="text-[10px] font-bold truncate max-w-[100px]">{nextEvent.title}</span>
                  </div>
                ) : (
                  <span className="text-[10px] font-bold opacity-80">{t('header.noEvents')}</span>
                )}
              </div>
            </div>

            {/* Daily Progress Bar */}
            <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden backdrop-blur-sm">
              <motion.div 
                className="h-full bg-white"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-14 relative z-20">
        <TripleDateBar selectedDate={time} />
      </div>

      <QuoteCard />
    </div>
  );
};

