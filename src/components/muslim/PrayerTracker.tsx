import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Moon, Sun, Cloud, Star, CheckCircle2, Circle, MapPin, Clock, AlertCircle, Sunset, Settings2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

export const PrayerTracker: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const logs = useLiveQuery(() => db.prayer_daily_log.where('prayer_date').equals(today).toArray()) || [];
  const calcMethodSetting = useLiveQuery(() => db.app_settings.where('key').equals('prayer_calc_method').first());
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSettings, setShowSettings] = useState(false);
  
  const selectedMethod = calcMethodSetting?.value || 'Egyptian';

  // Cairo coordinates as default for now
  const coordinates = new Coordinates(30.0444, 31.2357);
  
  let params;
  switch(selectedMethod) {
    case 'MuslimWorldLeague': params = CalculationMethod.MuslimWorldLeague(); break;
    case 'NorthAmerica': params = CalculationMethod.NorthAmerica(); break;
    case 'UmmAlQura': params = CalculationMethod.UmmAlQura(); break;
    case 'Karachi': params = CalculationMethod.Karachi(); break;
    case 'Kuwait': params = CalculationMethod.Kuwait(); break;
    case 'Qatar': params = CalculationMethod.Qatar(); break;
    case 'Singapore': params = CalculationMethod.Singapore(); break;
    case 'Tehran': params = CalculationMethod.Tehran(); break;
    case 'Turkey': params = CalculationMethod.Turkey(); break;
    case 'Egyptian':
    default: params = CalculationMethod.Egyptian(); break;
  }
  
  const date = new Date();
  const prayerTimes = new PrayerTimes(coordinates, date, params);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const prayers = [
    { id: 'fajr', name: 'Fajr', time: formatTime(prayerTimes.fajr), icon: Cloud, color: 'text-blue-400', bg: 'bg-blue-50' },
    { id: 'dhuhr', name: 'Dhuhr', time: formatTime(prayerTimes.dhuhr), icon: Sun, color: 'text-amber-400', bg: 'bg-amber-50' },
    { id: 'asr', name: 'Asr', time: formatTime(prayerTimes.asr), icon: Sun, color: 'text-orange-400', bg: 'bg-orange-50' },
    { id: 'maghrib', name: 'Maghrib', time: formatTime(prayerTimes.maghrib), icon: Sunset, color: 'text-rose-400', bg: 'bg-rose-50' },
    { id: 'isha', name: 'Isha', time: formatTime(prayerTimes.isha), icon: Moon, color: 'text-indigo-400', bg: 'bg-indigo-50' },
  ];

  const handleLogPrayer = async (prayerId: string, status: 'on_time' | 'late' | 'missed') => {
    const existing = logs.find(l => l.prayer_name === prayerId);
    if (existing) {
      await db.prayer_daily_log.update(existing.id!, { status, prayed_at: Date.now() });
    } else {
      await db.prayer_daily_log.add({
        prayer_date: today,
        prayer_name: prayerId,
        scheduled_time: Date.now(), // Simplified for now
        prayed_at: Date.now(),
        status,
        deleted_at: null
      });
    }
  };

  const handleMethodChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const existing = await db.app_settings.where('key').equals('prayer_calc_method').first();
    if (existing) {
      await db.app_settings.update(existing.id!, { value: e.target.value });
    } else {
      await db.app_settings.add({ key: 'prayer_calc_method', value: e.target.value });
    }
    setShowSettings(false);
  };

  const getNextPrayer = () => {
    const now = new Date();
    if (now < prayerTimes.fajr) return { ...prayers[0], timeObj: prayerTimes.fajr };
    if (now < prayerTimes.dhuhr) return { ...prayers[1], timeObj: prayerTimes.dhuhr };
    if (now < prayerTimes.asr) return { ...prayers[2], timeObj: prayerTimes.asr };
    if (now < prayerTimes.maghrib) return { ...prayers[3], timeObj: prayerTimes.maghrib };
    if (now < prayerTimes.isha) return { ...prayers[4], timeObj: prayerTimes.isha };
    
    // Tomorrow's Fajr
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    return { ...prayers[0], name: 'Next Fajr', time: formatTime(tomorrowTimes.fajr), timeObj: tomorrowTimes.fajr };
  };

  const nextPrayer = getNextPrayer();
  const completedPrayers = logs.filter(l => l.status === 'on_time' || l.status === 'late').length;
  const progress = (completedPrayers / 5) * 100;

  return (
    <div className="space-y-6">
      {/* Next Prayer Card */}
      <div className="bg-gradient-to-br from-[#1B5E20] to-[#0d3b11] rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
              <MapPin size={12} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Cairo, EG</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                <Clock size={12} />
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                </span>
              </div>
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 hover:bg-white/20 transition-colors"
              >
                <Settings2 size={14} />
              </button>
            </div>
          </div>
          
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 bg-black/20 rounded-2xl p-4 border border-white/10 backdrop-blur-md"
            >
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/70 mb-2">
                Calculation Method
              </label>
              <select 
                value={selectedMethod}
                onChange={handleMethodChange}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#FFD700] transition-colors"
              >
                <option value="Egyptian" className="text-slate-800">Egyptian General Authority of Survey</option>
                <option value="MuslimWorldLeague" className="text-slate-800">Muslim World League</option>
                <option value="NorthAmerica" className="text-slate-800">ISNA (North America)</option>
                <option value="UmmAlQura" className="text-slate-800">Umm Al-Qura University, Makkah</option>
                <option value="Karachi" className="text-slate-800">University of Islamic Sciences, Karachi</option>
                <option value="Kuwait" className="text-slate-800">Kuwait</option>
                <option value="Qatar" className="text-slate-800">Qatar</option>
                <option value="Singapore" className="text-slate-800">Majlis Ugama Islam Singapura</option>
                <option value="Tehran" className="text-slate-800">Institute of Geophysics, University of Tehran</option>
                <option value="Turkey" className="text-slate-800">Diyanet İşleri Başkanlığı, Turkey</option>
              </select>
            </motion.div>
          )}

          <div className="space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-black text-[#FFD700]">{completedPrayers}</span>
                  <span className="text-xl font-black opacity-40">/5</span>
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">Prayers Completed</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Next Up</p>
                <p className="text-2xl font-black uppercase text-[#FFD700]">{nextPrayer.name}</p>
                <p className="text-sm font-bold opacity-80">{nextPrayer.time}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-3 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-[#FFD700] shadow-[0_0_15px_rgba(255,215,0,0.5)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Prayers List */}
      <div className="grid grid-cols-1 gap-3">
        {prayers.map((prayer, i) => {
          const log = logs.find(l => l.prayer_name === prayer.id);
          const status = log?.status;
          
          return (
            <motion.div 
              key={prayer.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`p-4 rounded-[2rem] border transition-all ${
                status === 'on_time' ? 'bg-[#1B5E20]/5 border-[#1B5E20]/20' : 
                status === 'late' ? 'bg-amber-50 border-amber-200' :
                status === 'missed' ? 'bg-rose-50 border-rose-200' :
                'bg-white border-slate-100 hover:border-[#1B5E20]/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${prayer.bg} ${prayer.color}`}>
                    <prayer.icon size={22} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-tight text-slate-800">
                      {prayer.name}
                    </h4>
                    <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">{prayer.time}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {/* Status Buttons */}
                  <button 
                    onClick={() => handleLogPrayer(prayer.id, 'on_time')}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      status === 'on_time' ? 'bg-[#1B5E20] text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-[#1B5E20]/10 hover:text-[#1B5E20]'
                    }`}
                    title="On Time"
                  >
                    <CheckCircle2 size={18} />
                  </button>
                  <button 
                    onClick={() => handleLogPrayer(prayer.id, 'late')}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      status === 'late' ? 'bg-amber-500 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-amber-100 hover:text-amber-600'
                    }`}
                    title="Late"
                  >
                    <Clock size={18} />
                  </button>
                  <button 
                    onClick={() => handleLogPrayer(prayer.id, 'missed')}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      status === 'missed' ? 'bg-rose-500 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-rose-100 hover:text-rose-600'
                    }`}
                    title="Missed"
                  >
                    <AlertCircle size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
