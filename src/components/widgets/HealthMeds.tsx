// src/components/widgets/HealthMeds.tsx
import React, { useState } from 'react';
import { Pill, Activity, CalendarHeart, Check, Bell, Clock } from 'lucide-react';
import { db } from '../../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from '../../store/useTranslation';

export function HealthMeds() {
  const [activeTab, setActiveTab] = useState<'meds' | 'cycle'>('meds');
  const { t } = useTranslation();

  // Dummy data for prototype
  const medications = [
    { id: '1', name: 'Vitamin D', time: '10:00 AM', condition: 'Post-meal', inventory: 12 },
    { id: '2', name: 'Omega 3', time: '02:00 PM', condition: 'With food', inventory: 45 },
    { id: '3', name: 'Iron Supplement', time: '09:00 PM', condition: 'Before bed', inventory: 5 },
  ];

  const todayStr = new Date().toISOString().split('T')[0];
  const loggedMeds = useLiveQuery(
    () => db.globalEvents
      .where('sourceApp')
      .equals('health-meds')
      .filter(e => new Date(e.startTime).toISOString().split('T')[0] === todayStr)
      .toArray(),
    [todayStr]
  ) || [];

  const handleTakeMed = async (med: any) => {
    if (navigator.vibrate) navigator.vibrate(50);
    await db.globalEvents.add({
      title: `Took ${med.name}`,
      startTime: Date.now(),
      sourceApp: 'health-meds',
      isCompleted: true,
      priority: 1
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col h-full relative overflow-hidden transition-all duration-500">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-slate-800 font-semibold flex items-center gap-2">
          <Activity size={18} className="text-rose-500" />
          {t('widget.meds.title')}
        </h3>
        <div className="flex bg-slate-50 border border-slate-100 rounded-lg p-1">
          <button 
            onClick={() => setActiveTab('meds')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${activeTab === 'meds' ? 'bg-rose-50 text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t('widget.meds.meds')}
          </button>
          <button 
            onClick={() => setActiveTab('cycle')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${activeTab === 'cycle' ? 'bg-rose-50 text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t('widget.meds.cycle')}
          </button>
        </div>
      </div>

      {activeTab === 'meds' ? (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
          {medications.map(med => {
            const isCompleted = loggedMeds.some(l => l.title === `Took ${med.name}`);
            const isLowInventory = med.inventory <= 7;

            return (
              <div key={med.id} className={`p-3 rounded-xl border transition-all ${isCompleted ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 hover:border-rose-200 hover:shadow-sm'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-600">{med.time}</span>
                  </div>
                  <div className="flex gap-2">
                    {!isCompleted && (
                      <button className="w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200">
                        <Bell size={12} />
                      </button>
                    )}
                    <button
                      onClick={() => !isCompleted && handleTakeMed(med)}
                      disabled={isCompleted}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all border ${
                        isCompleted ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 text-transparent border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-500'
                      }`}
                    >
                      <Check size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="flex justify-between items-end mt-1">
                  <div>
                    <h4 className={`font-semibold text-sm ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {med.name}
                    </h4>
                    <span className="text-[10px] text-slate-500">{med.condition}</span>
                  </div>
                  {isLowInventory && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-100">
                      {med.inventory} {t('widget.meds.left')}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center mb-4 border border-rose-100">
            <CalendarHeart size={28} className="text-rose-500" />
          </div>
          <h4 className="text-slate-800 font-medium mb-1">{t('widget.meds.cycleTracking')}</h4>
          <p className="text-xs text-slate-500 mb-4">{t('widget.meds.cycleDesc')}</p>
          <button className="px-4 py-2 bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 rounded-lg text-xs font-medium transition-colors">
            {t('widget.meds.logPeriod')}
          </button>
        </div>
      )}
    </div>
  );
}
