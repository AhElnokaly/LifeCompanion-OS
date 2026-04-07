import React, { useEffect, useState } from 'react';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useStore } from '../store/useStore';
import { useLocationStore } from '../store/useLocationStore';
import { useMindStore } from '../store/useMindStore';
import { useSettingsStore, PrayerCalculationMethod } from '../store/useSettingsStore';
import { useTranslation } from '../store/useTranslation';
import { MicroAppProps } from '../core/WidgetRegistry';
import { Settings, Info, X } from 'lucide-react';

const CALCULATION_METHODS: { id: PrayerCalculationMethod; name: string; desc: string; descAr: string }[] = [
  { id: 'Egyptian', name: 'Egyptian General Authority', desc: 'Egyptian General Authority of Survey. Used in Egypt, Africa, Syria, Iraq, Lebanon, Malaysia.', descAr: 'الهيئة المصرية العامة للمساحة. تستخدم في مصر، إفريقيا، سوريا، العراق، لبنان، ماليزيا.' },
  { id: 'MuslimWorldLeague', name: 'Muslim World League', desc: 'Muslim World League. Standard in Europe, Far East, parts of US.', descAr: 'رابطة العالم الإسلامي. معيار في أوروبا، الشرق الأقصى، أجزاء من أمريكا.' },
  { id: 'NorthAmerica', name: 'ISNA', desc: 'Islamic Society of North America. Used in North America (US and Canada).', descAr: 'الجمعية الإسلامية لأمريكا الشمالية. تستخدم في أمريكا الشمالية.' },
  { id: 'UmmAlQura', name: 'Umm Al-Qura', desc: 'Umm Al-Qura University, Makkah. Used in the Arabian Peninsula.', descAr: 'جامعة أم القرى، مكة المكرمة. تستخدم في شبه الجزيرة العربية.' },
  { id: 'Gulf', name: 'Gulf Region', desc: 'Gulf Region. Used in UAE and neighboring countries.', descAr: 'منطقة الخليج. تستخدم في الإمارات والدول المجاورة.' },
  { id: 'Kuwait', name: 'Kuwait', desc: 'Kuwait. Used in Kuwait.', descAr: 'الكويت. تستخدم في الكويت.' },
  { id: 'Qatar', name: 'Qatar', desc: 'Qatar. Used in Qatar.', descAr: 'قطر. تستخدم في قطر.' },
  { id: 'Singapore', name: 'Singapore', desc: 'Majlis Ugama Islam Singapura. Used in Singapore.', descAr: 'المجلس الديني الإسلامي بسنغافورة. تستخدم في سنغافورة.' },
  { id: 'Tehran', name: 'Tehran', desc: 'Institute of Geophysics, University of Tehran. Used in Iran.', descAr: 'معهد الجيوفيزياء، جامعة طهران. تستخدم في إيران.' },
  { id: 'Turkey', name: 'Turkey', desc: 'Diyanet İşleri Başkanlığı. Used in Turkey.', descAr: 'رئاسة الشؤون الدينية. تستخدم في تركيا.' },
];

export const MuslimHabits: React.FC<MicroAppProps> = ({ setTriggerActive, mode = 'expanded', isLiteMode }) => {
  const setCelestialTimes = useStore(state => state.setCelestialTimes);
  const { latitude, longitude } = useLocationStore();
  const { triggerReflection } = useMindStore();
  const { performanceMode, prayerCalculationMethod, setPrayerCalculationMethod } = useSettingsStore();
  const { t, language } = useTranslation();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [nextPrayerName, setNextPrayerName] = useState<string>('');
  const [nextPrayerTime, setNextPrayerTime] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);
  const [infoMethod, setInfoMethod] = useState<PrayerCalculationMethod | null>(null);

  const lite = isLiteMode || performanceMode === 'lite';

  const formatNum = (num: number | string) => {
    const n = typeof num === 'string' ? parseInt(num, 10) : num;
    if (isNaN(n)) return num;
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US').format(n);
  };

  // Fetch events for today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const todayEvents = useLiveQuery(
    () => db.globalEvents
      .where('startTime')
      .between(todayStart.getTime(), todayEnd.getTime())
      .filter(e => e.sourceApp === 'muslim-habits')
      .toArray(),
    []
  );

  useEffect(() => {
    const lat = latitude ?? 31.2001;
    const lng = longitude ?? 29.9187;
    const coords = new Coordinates(lat, lng);
    
    const date = new Date();
    const params = CalculationMethod[prayerCalculationMethod]();
    const pt = new PrayerTimes(coords, date, params);
    setPrayerTimes(pt);

    // Export celestial times
    setCelestialTimes({ sunrise: pt.sunrise, sunset: pt.maghrib });

    // Sync to DB for the next 7 days
    const syncPrayers = async () => {
      const tStart = new Date();
      tStart.setHours(0, 0, 0, 0);
      const tEnd = new Date();
      tEnd.setDate(tEnd.getDate() + 7);
      tEnd.setHours(23, 59, 59, 999);

      await db.transaction('rw', db.globalEvents, async () => {
        const existingEvents = await db.globalEvents
          .where('startTime')
          .between(tStart.getTime(), tEnd.getTime())
          .filter(e => e.sourceApp === 'muslim-habits')
          .toArray();

        if (existingEvents.length > 0) {
          const idsToDelete = existingEvents.map(e => e.id!);
          await db.globalEvents.bulkDelete(idsToDelete);
        }

        const events = [];
        for (let i = 0; i < 7; i++) {
          const d = new Date();
          d.setDate(d.getDate() + i);
          const dayPt = new PrayerTimes(coords, d, params);
          
          const prayers = [
            { name: 'Fajr', time: dayPt.fajr },
            { name: 'Dhuhr', time: dayPt.dhuhr },
            { name: 'Asr', time: dayPt.asr },
            { name: 'Maghrib', time: dayPt.maghrib },
            { name: 'Isha', time: dayPt.isha },
          ];

          events.push(...prayers.map(p => ({
            sourceApp: 'muslim-habits',
            title: p.name,
            startTime: p.time.getTime(),
            isCompleted: false,
            priority: 1
          })));
        }
        
        await db.globalEvents.bulkAdd(events);
      });
    };

    syncPrayers();
  }, [setCelestialTimes, latitude, longitude, prayerCalculationMethod]);

  useEffect(() => {
    if (!prayerTimes) return;

    const interval = setInterval(() => {
      const now = new Date();
      
      // Determine next prayer
      let next = prayerTimes.nextPrayer();
      let nextTime = prayerTimes.timeForPrayer(next);
      
      if (next === 'none') {
        // Tomorrow's Fajr
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const lat = latitude ?? 31.2001;
        const lng = longitude ?? 29.9187;
        const coords = new Coordinates(lat, lng);
        const ptTomorrow = new PrayerTimes(coords, tomorrow, CalculationMethod[prayerCalculationMethod]());
        next = 'fajr';
        nextTime = ptTomorrow.fajr;
      }
      
      setNextPrayerName(next.charAt(0).toUpperCase() + next.slice(1));
      setNextPrayerTime(nextTime);

      if (nextTime) {
        const diff = nextTime.getTime() - now.getTime();
        if (diff > 0) {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setCountdown(`${formatNum(hours.toString().padStart(2, '0'))}:${formatNum(mins.toString().padStart(2, '0'))}:${formatNum(secs.toString().padStart(2, '0'))}`);
        } else {
          setCountdown(`${formatNum('00')}:${formatNum('00')}:${formatNum('00')}`);
        }
      }

      // Smart Visibility Logic (20 mins before/after any prayer)
      const prayers = [prayerTimes.fajr, prayerTimes.dhuhr, prayerTimes.asr, prayerTimes.maghrib, prayerTimes.isha];
      const isWithinWindow = prayers.some(time => {
        const diffMins = Math.abs(time.getTime() - now.getTime()) / (1000 * 60);
        return diffMins <= 20;
      });
      setTriggerActive(isWithinWindow);

    }, lite ? 60000 : 1000); // Reduce frequency in lite mode

    return () => clearInterval(interval);
  }, [prayerTimes, setTriggerActive, lite, language, prayerCalculationMethod]);

  if (!todayEvents) return <div className="p-4 text-[#F8FAFC]">Loading...</div>;

  const markDone = async (id?: number, prayerName?: string) => {
    if (id) {
      await db.globalEvents.update(id, { isCompleted: true });
      
      // Also log to specific muslimHabits table
      if (prayerName) {
        await db.muslimHabits.add({
          date: new Date().toISOString().split('T')[0],
          prayer: prayerName,
          status: 'done'
        });
      }

      triggerReflection();
      if (navigator.vibrate) navigator.vibrate(50);
    }
  };

  const prayersList = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  const containerClass = lite 
    ? "p-5 flex flex-col h-full justify-between bg-slate-800 rounded-2xl border border-slate-700 relative" 
    : "p-5 flex flex-col h-full justify-between bg-[#1E293B]/60 backdrop-blur-xl rounded-2xl border border-white/5 shadow-lg relative";

  const getTranslatedPrayerName = (name: string) => {
    const key = `prayer.${name.toLowerCase()}`;
    return t(key as any);
  };

  if (mode === 'compact') {
    return (
      <div className={containerClass}>
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-xs font-medium text-slate-400">{t('prayer.next')}</h4>
            <h2 className="text-lg font-bold text-[#38BDF8]">{nextPrayerName ? getTranslatedPrayerName(nextPrayerName) : 'Prayer'}</h2>
          </div>
          <div className="text-xl font-mono font-black tracking-tight text-white" dir="ltr">
            {countdown || '--:--'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      {/* Settings Button */}
      <button 
        onClick={() => setShowSettings(!showSettings)}
        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
      >
        <Settings size={18} />
      </button>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute inset-0 z-10 bg-slate-900/95 backdrop-blur-md rounded-2xl p-5 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-white font-bold">{language === 'ar' ? 'طريقة الحساب' : 'Calculation Method'}</h3>
            <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
            {CALCULATION_METHODS.map(method => (
              <div key={method.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                <button 
                  className={`flex-1 text-left ${prayerCalculationMethod === method.id ? 'text-[#38BDF8] font-bold' : 'text-slate-300'}`}
                  onClick={() => {
                    setPrayerCalculationMethod(method.id);
                    setShowSettings(false);
                  }}
                >
                  {method.name}
                </button>
                <button 
                  onClick={() => setInfoMethod(infoMethod === method.id ? null : method.id)}
                  className="text-slate-500 hover:text-[#38BDF8] p-1"
                >
                  <Info size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Modal */}
      {infoMethod && showSettings && (
        <div className="absolute inset-x-4 bottom-4 z-20 bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-2xl">
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-[#38BDF8] font-bold text-sm">
              {CALCULATION_METHODS.find(m => m.id === infoMethod)?.name}
            </h4>
            <button onClick={() => setInfoMethod(null)} className="text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed">
            {language === 'ar' 
              ? CALCULATION_METHODS.find(m => m.id === infoMethod)?.descAr 
              : CALCULATION_METHODS.find(m => m.id === infoMethod)?.desc}
          </p>
        </div>
      )}

      <div className="flex flex-col items-center">
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('prayer.next')}</h4>
        <h2 className="text-2xl font-bold text-[#38BDF8]">{nextPrayerName ? getTranslatedPrayerName(nextPrayerName) : 'Prayer'}</h2>
        <div className="text-4xl font-mono font-black tracking-tight text-white my-4" dir="ltr">
          {countdown || '--:--:--'}
        </div>
      </div>

      <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-700/50">
        {prayersList.map((prayerName) => {
          const event = todayEvents.find(e => e.title.toLowerCase() === prayerName.toLowerCase());
          const isCompleted = event?.isCompleted;
          const translatedName = getTranslatedPrayerName(prayerName);
          
          return (
            <div key={prayerName} className="flex flex-col items-center gap-2">
              <button
                onClick={() => !isCompleted && markDone(event?.id, prayerName)}
                disabled={isCompleted || !event}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isCompleted 
                    ? lite ? 'bg-emerald-500 text-white' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
                    : lite ? 'bg-slate-700 text-slate-300' : 'bg-slate-800/50 text-slate-400 border border-slate-700 hover:bg-slate-700'
                }`}
              >
                <span className="text-xs font-bold">{translatedName[0]}</span>
              </button>
              <span className="text-[10px] text-slate-500 font-medium">{translatedName}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

