// src/components/CelestialHeader.tsx
import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTranslation } from '../store/useTranslation';
import moment from 'moment-hijri';

const copticMonths = [
  'Thout', 'Paopi', 'Hathor', 'Koiak', 'Tobi', 'Meshir', 
  'Baramhat', 'Parmouti', 'Pashons', 'Paoni', 'Epip', 'Mesori', 'Nasie'
];

const getCopticDateString = (date: Date) => {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-coptic', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(date);
  const day = parts.find(p => p.type === 'day')?.value || '1';
  const monthNum = parseInt(parts.find(p => p.type === 'month')?.value || '1', 10);
  const year = parts.find(p => p.type === 'year')?.value.split(' ')[0] || '1';
  const monthName = copticMonths[monthNum - 1] || 'Unknown';
  return `${day} ${monthName} ${year} ERA`;
};

// +++ أضيف بناءً على طلبك +++
export const CelestialHeader: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const { celestialTimes, activeCalendarMode } = useStore();
  const { performanceMode } = useSettingsStore();
  const [radius, setRadius] = useState(150);
  const { language } = useTranslation();

  useEffect(() => {
    if (performanceMode === 'lite') return; // Stop live animation
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [performanceMode]);

  useEffect(() => {
    const updateRadius = () => {
      setRadius(Math.min(window.innerWidth * 0.4, 300));
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  const defaultSunrise = new Date(time);
  defaultSunrise.setHours(6, 0, 0, 0);
  const defaultSunset = new Date(time);
  defaultSunset.setHours(18, 0, 0, 0);

  const sunrise = celestialTimes.sunrise || defaultSunrise;
  const sunset = celestialTimes.sunset || defaultSunset;

  let isDay = false;
  let percentage = 0;

  if (time >= sunrise && time < sunset) {
    isDay = true;
    const daylightDuration = sunset.getTime() - sunrise.getTime();
    const elapsedTime = time.getTime() - sunrise.getTime();
    percentage = elapsedTime / daylightDuration;
  } else {
    isDay = false;
    let nightStart = sunset;
    let nextMorning = new Date(sunrise);
    
    if (time >= sunset) {
      nextMorning.setDate(nextMorning.getDate() + 1);
    } else {
      nightStart = new Date(sunset);
      nightStart.setDate(nightStart.getDate() - 1);
    }
    
    const nightDuration = nextMorning.getTime() - nightStart.getTime();
    const elapsedTime = time.getTime() - nightStart.getTime();
    percentage = elapsedTime / nightDuration;
  }

  const theta = Math.PI * (1 - percentage);
  const x = Math.cos(theta) * radius;
  const y = Math.sin(theta) * radius;

  const gregorianDay = time.getDate();
  const gregorianMonth = new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', { month: 'long' }).format(time);
  const gregorianYear = time.getFullYear();
  const gregorian = `${gregorianDay} ${gregorianMonth} ${gregorianYear} AD`;

  const hijri = `${moment(time).format('iD iMMMM iYYYY')} AH`;
  const coptic = getCopticDateString(time);

  let primaryText = gregorian;
  let secondaryTexts = [hijri, coptic];
  
  if (activeCalendarMode === 'hijri') {
    primaryText = hijri;
    secondaryTexts = [gregorian, coptic];
  } else if (activeCalendarMode === 'coptic') {
    primaryText = coptic;
    secondaryTexts = [gregorian, hijri];
  }

  return (
    <>
      <div 
        className="relative w-full h-[25vh] overflow-hidden flex flex-col items-center justify-center border-b border-white/5"
        style={{ 
          backgroundColor: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(12px)', 
          WebkitBackdropFilter: 'blur(12px)' 
        }}
      >
        {!isDay && performanceMode !== 'lite' && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(30)].map((_, i) => (
              <div 
                key={i} 
                className="absolute bg-white rounded-full opacity-50 animate-pulse"
                style={{
                  width: Math.random() * 2 + 1 + 'px',
                  height: Math.random() * 2 + 1 + 'px',
                  top: Math.random() * 100 + '%',
                  left: Math.random() * 100 + '%',
                  animationDelay: Math.random() * 2 + 's',
                  animationDuration: Math.random() * 3 + 2 + 's'
                }} 
              />
            ))}
          </div>
        )}

        <div className="absolute bottom-0 left-1/2 w-full h-full pointer-events-none z-0">
          <div 
            className="absolute bottom-0 left-1/2 rounded-t-full border-t border-l border-r border-dashed border-[#94A3B8]/20"
            style={{
              width: `${radius * 2}px`,
              height: `${radius}px`,
              transform: 'translateX(-50%)'
            }}
          />
          
          <div 
            className="absolute bottom-0 left-1/2 transition-all duration-1000 ease-linear"
            style={{ 
              transform: `translate(calc(-50% + ${x}px), calc(50% - ${y}px))` 
            }}
          >
            {isDay ? (
              <div 
                className="w-8 h-8 md:w-10 md:h-10 rounded-full" 
                style={{ 
                  backgroundColor: '#FFD700',
                  boxShadow: '0 0 30px 10px rgba(255, 215, 0, 0.3)'
                }} 
              />
            ) : (
              <div 
                className="w-6 h-6 md:w-8 md:h-8 rounded-full" 
                style={{ 
                  backgroundColor: '#E2E8F0',
                  boxShadow: '0 0 20px 5px rgba(226, 232, 240, 0.2)'
                }} 
              />
            )}
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center space-y-2 mt-4">
          <div 
            className="text-5xl md:text-6xl font-bold tracking-tight" 
            style={{ color: '#F8FAFC' }}
            dir="ltr"
          >
            {time.toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </div>
          
          <div 
            className="flex flex-col items-center text-sm md:text-base font-medium space-y-1" 
            style={{ color: '#94A3B8' }}
          >
            <span className="text-[#F8FAFC]">{primaryText}</span>
            <div className="flex items-center space-x-3 text-xs md:text-sm opacity-80">
              <span>{secondaryTexts[0]}</span>
              <span>•</span>
              <span>{secondaryTexts[1]}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

