import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';
import { db } from '../../core/db';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { NotificationService } from '../../utils/notifications';

// +++ أضيف بناءً على طلبك +++
export function MuslimHabits() {
  const triggerPrayerCompleted = useEcosystemStore((state) => state.triggerPrayerCompleted);
  const [nextPrayerName, setNextPrayerName] = useState<string>('');
  const [countdown, setCountdown] = useState<string>('');
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);

  const settings = useLiveQuery(() => db.userSettings.get('widget_muslim-habits'));

  const todayStr = new Date().toISOString().split('T')[0];
  
  const loggedPrayers = useLiveQuery(
    () => db.muslimHabits.where('date').equals(todayStr).toArray(),
    [todayStr]
  ) || [];

  const prayersList = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => setCoords({ lat: position.coords.latitude, lng: position.coords.longitude }),
        (error) => console.warn('Geolocation error:', error),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  useEffect(() => {
    // Default to Alexandria, Egypt if geolocation fails or is pending
    const coordinates = new Coordinates(coords?.lat || 31.2001, coords?.lng || 29.9187);
    
    let params = CalculationMethod.Egyptian();
    const method = settings?.value?.calculationMethod;
    if (method === 'makkah') params = CalculationMethod.UmmAlQura();
    else if (method === 'mwl') params = CalculationMethod.MuslimWorldLeague();
    else if (method === 'isna') params = CalculationMethod.NorthAmerica();

    const date = new Date();
    const prayerTimes = new PrayerTimes(coordinates, date, params);

    const updateCountdown = () => {
      const now = new Date();
      const next = prayerTimes.nextPrayer();
      
      if (next && next !== 'none') {
        const prayerName = next.charAt(0).toUpperCase() + next.slice(1);
        setNextPrayerName(prayerName);
        const nextTime = prayerTimes.timeForPrayer(next);
        if (nextTime) {
          const diff = nextTime.getTime() - now.getTime();
          if (diff > 0) {
            const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const m = Math.floor((diff / 1000 / 60) % 60);
            const s = Math.floor((diff / 1000) % 60);
            setCountdown(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
            
            // Schedule notification if enabled
            if (settings?.value?.notificationsEnabled && diff < 24 * 60 * 60 * 1000) {
               const preAlertMinutes = settings?.value?.preAdhanAlert || 15;
               const alertTime = nextTime.getTime() - (preAlertMinutes * 60 * 1000);
               
               // Only schedule if the alert time is in the future
               if (alertTime > now.getTime()) {
                 // We use a unique key to prevent duplicate scheduling in a real app
                 // For prototype, we just rely on the NotificationService's internal logic
                 NotificationService.schedule(`Upcoming Prayer: ${prayerName}`, {
                   body: `Time for ${prayerName} is in ${preAlertMinutes} minutes.`,
                   timestamp: alertTime
                 });
               }
               
               // Schedule exact time notification
               NotificationService.schedule(`Time for ${prayerName}`, {
                 body: `It is now time for ${prayerName} prayer.`,
                 timestamp: nextTime.getTime()
               });
            }
          } else {
            setCountdown('00:00:00');
          }
        }
      } else {
        setNextPrayerName('Tomorrow');
        setCountdown('--:--:--');
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [coords, settings?.value?.calculationMethod, settings?.value?.notificationsEnabled, settings?.value?.preAdhanAlert]);

  const handlePrayerClick = async (prayer: string) => {
    const isLogged = loggedPrayers.some(p => p.prayer === prayer);
    if (isLogged) return;

    await db.muslimHabits.add({
      date: todayStr,
      prayer,
      status: 'done'
    });
    
    triggerPrayerCompleted();
  };

  return (
    <div className="bg-emerald-950/40 backdrop-blur-md rounded-2xl border border-emerald-500/20 p-6 flex flex-col h-full items-center justify-center relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="text-center mb-6 z-10">
        <h2 className="text-sm font-medium text-emerald-400/80 uppercase tracking-widest mb-1">
          Next: {nextPrayerName}
        </h2>
        <div className="text-3xl font-mono font-light text-white tracking-wider">
          {countdown}
        </div>
      </div>

      <div className="flex justify-between w-full max-w-[240px] z-10">
        {prayersList.map((prayer) => {
          const isCompleted = loggedPrayers.some(p => p.prayer === prayer);
          return (
            <div key={prayer} className="flex flex-col items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.8 }}
                onClick={() => handlePrayerClick(prayer)}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                  isCompleted 
                    ? 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.4)]' 
                    : 'bg-transparent border-slate-600 hover:border-emerald-500/50'
                }`}
              >
                {isCompleted && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-4 h-4 bg-emerald-400 rounded-full"
                  />
                )}
              </motion.button>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                {prayer.substring(0, 3)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
