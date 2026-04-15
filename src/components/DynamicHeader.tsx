import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Info, Calendar as CalendarIcon, Briefcase, Moon as MoonIcon, Wallet, Sparkles, ChevronLeft, Pill, Heart } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTranslation } from '../store/useTranslation';
import { getSkyPhase, SKY_PHASES } from '../themes/dynamic';
import { StarsCanvas, RainCanvas, SunComponent, MoonComponent } from '../layers/sky';
import { getMoonPhase } from '../utils/moonPhase';

export const DynamicHeader: React.FC = () => {
  const { currentTab, setCurrentTab, activeApp, setActiveApp } = useStore();
  const { performanceMode, setPerformanceMode } = useSettingsStore();
  const { t, language } = useTranslation();
  const [time, setTime] = useState(new Date());
  const [weather] = useState<'clear' | 'cloudy' | 'rain' | 'dust'>('clear');
  
  useEffect(() => {
    // Optimization: Update time every minute instead of every second if we don't need second-level precision,
    // but since we want smooth sun/moon animation, we can keep it at 1000ms or use requestAnimationFrame.
    // For now, keeping 1000ms but using CSS variables for smooth transitions.
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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
    if (activeApp) {
      switch (activeApp) {
        case 'work': return { title: t('tab.work.title'), icon: Briefcase };
        case 'muslim': return { title: t('tab.muslim.title'), icon: MoonIcon };
        case 'finance': return { title: t('tab.finance.title'), icon: Wallet };
        case 'medications': return { title: t('widget.meds.title'), icon: Pill };
        case 'cycle': return { title: t('widget.meds.cycleTracking'), icon: Heart };
        default: return { title: 'App', icon: Sparkles };
      }
    }

    switch (currentTab) {
      case 'home': return { title: t('tab.default.title') || 'Home', icon: CalendarIcon };
      case 'settings': return { title: t('tab.settings.title'), icon: Settings };
      default: return { title: t('tab.default.title'), icon: Sparkles };
    }
  };

  const tabInfo = getTabInfo();

  // Mock prayer times for dynamic display
  const prayers = [
    { id: 'fajr', label: t('prayer.fajr') || 'Fajr', time: 5 },
    { id: 'sunrise', label: 'Sunrise', time: 6.5 },
    { id: 'dhuhr', label: t('prayer.dhuhr') || 'Dhuhr', time: 12 },
    { id: 'asr', label: t('prayer.asr') || 'Asr', time: 15.5 },
    { id: 'maghrib', label: t('prayer.maghrib') || 'Maghrib', time: 18 },
    { id: 'isha', label: t('prayer.isha') || 'Isha', time: 19.5 }
  ];

  let currentPrayerIdx = -1;
  for (let i = 0; i < prayers.length; i++) {
    if (timeDecimal >= prayers[i].time) {
      currentPrayerIdx = i;
    }
  }
  const nextPrayerIdx = (currentPrayerIdx + 1) % prayers.length;
  const nextPrayer = prayers[nextPrayerIdx];
  
  let hoursUntil = nextPrayer.time - timeDecimal;
  if (hoursUntil < 0) hoursUntil += 24;
  const minsUntil = Math.round(hoursUntil * 60);
  const timeUntilStr = minsUntil > 60 ? `${Math.floor(minsUntil/60)}h ${minsUntil%60}m` : `${minsUntil} min`;

  // CSS Variables for dynamic styling and optimized animations
  const headerStyle = {
    '--header-bg': phase.gradient,
    '--sun-pos': `${sunPos}%`,
    '--sun-alt': `${100 - sunAlt}%`,
    '--moon-pos': `${moonPos}%`,
    '--moon-alt': `${100 - moonAlt}%`,
    '--header-padding': '1.5rem',
    '--header-pt': '3rem',
    background: 'var(--header-bg)',
  } as React.CSSProperties;

  return (
    <div 
      className={`relative w-full overflow-hidden transition-all duration-[3000ms] ease-in-out shadow-2xl flex-shrink-0 ${activeApp ? 'h-32 rounded-b-3xl' : 'h-64 rounded-b-[2.5rem]'}`}
      style={headerStyle}
    >
      <StarsCanvas opacity={phase.starOpacity} count={phase.starCount} />
      {weather === 'rain' && <RainCanvas intensity={0.5} />}

      {phase.sunPosition !== undefined && timeDecimal >= 6 && timeDecimal <= 18 && (
        <SunComponent position={sunPos} altitude={sunAlt} color={phase.accentColor} />
      )}

      {phase.moonOpacity !== undefined && (timeDecimal > 18 || timeDecimal < 6) && (
        <MoonComponent 
          phase={moonPhase} 
          position={moonPos} 
          altitude={moonAlt} 
          opacity={phase.moonOpacity} 
        />
      )}

      {/* Overlay gradient for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />

      <div 
        className="relative z-10 flex flex-col h-full text-white"
        style={{ padding: 'var(--header-padding)', paddingTop: 'var(--header-pt)' }}
      >
        <div className="flex justify-between items-start">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeApp || currentTab}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-3"
            >
              {activeApp && (
                <button 
                  onClick={() => setActiveApp(null)}
                  className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft size={24} />
                </button>
              )}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">{tabInfo.title}</h1>
                {!activeApp && <p className="text-lg font-medium opacity-90 mt-1">{timeUntilStr} to {nextPrayer.label}</p>}
              </div>
            </motion.div>
          </AnimatePresence>
          
          <div className="flex items-center gap-3">
            {!activeApp && (
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider">LITE</span>
                <button 
                  onClick={() => setPerformanceMode(performanceMode === 'lite' ? 'balanced' : 'lite')}
                  className="w-8 h-4 bg-white/20 rounded-full relative transition-colors"
                >
                  <motion.div 
                    className="absolute top-0.5 w-3 h-3 bg-white rounded-full" 
                    animate={{ left: performanceMode === 'lite' ? '18px' : '2px' }}
                  />
                </button>
              </div>
            )}
            <button 
              onClick={() => {
                setActiveApp(null);
                setCurrentTab('settings');
              }}
              className="w-8 h-8 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 hover:bg-white/20 transition-colors"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>

        {/* Prayer Times Row - Only show on Dashboard */}
        {!activeApp && (
          <div className="mt-auto flex items-center justify-between bg-white/5 backdrop-blur-md rounded-2xl p-1 border border-white/10 overflow-x-auto hide-scrollbar">
            {prayers.map((prayer, i) => (
              <div 
                key={prayer.id} 
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                  i === nextPrayerIdx ? 'bg-[#10B981] text-white shadow-lg' : 'text-slate-300 hover:text-white'
                }`}
              >
                {prayer.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

