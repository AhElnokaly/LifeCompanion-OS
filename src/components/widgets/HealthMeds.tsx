import React, { useState } from 'react';
import { Pill, Activity, CalendarHeart, Check, Bell, Clock } from 'lucide-react';
import { db } from '../../core/db';
import { useLiveQuery } from 'dexie-react-hooks';

export function HealthMeds() {
  const [activeTab, setActiveTab] = useState<'meds' | 'cycle'>('meds');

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
    <div className="bg-rose-900/30 backdrop-blur-md rounded-2xl border border-rose-500/20 p-5 flex flex-col h-full relative overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-slate-200 font-semibold flex items-center gap-2">
          <Activity size={18} className="text-rose-400" />
          Health & Meds
        </h3>
        <div className="flex bg-slate-800/50 rounded-lg p-1">
          <button 
            onClick={() => setActiveTab('meds')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${activeTab === 'meds' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400 hover:text-slate-300'}`}
          >
            Meds
          </button>
          <button 
            onClick={() => setActiveTab('cycle')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${activeTab === 'cycle' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400 hover:text-slate-300'}`}
          >
            Cycle
          </button>
        </div>
      </div>

      {activeTab === 'meds' ? (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
          {medications.map(med => {
            const isCompleted = loggedMeds.some(l => l.title === `Took ${med.name}`);
            const isLowInventory = med.inventory <= 7;

            return (
              <div key={med.id} className={`p-3 rounded-xl border transition-all ${isCompleted ? 'bg-slate-800/40 border-slate-700/50 opacity-60' : 'bg-slate-800 border-slate-700'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-300">{med.time}</span>
                  </div>
                  <div className="flex gap-2">
                    {!isCompleted && (
                      <button className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-600 transition-colors">
                        <Bell size={12} />
                      </button>
                    )}
                    <button
                      onClick={() => !isCompleted && handleTakeMed(med)}
                      disabled={isCompleted}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-transparent hover:bg-emerald-500/20 hover:text-emerald-400'
                      }`}
                    >
                      <Check size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="flex justify-between items-end mt-1">
                  <div>
                    <h4 className={`font-semibold text-sm ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                      {med.name}
                    </h4>
                    <span className="text-[10px] text-slate-400">{med.condition}</span>
                  </div>
                  {isLowInventory && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-rose-500/20 text-rose-400">
                      {med.inventory} left
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-4">
            <CalendarHeart size={28} className="text-rose-400" />
          </div>
          <h4 className="text-slate-200 font-medium mb-1">Cycle Tracking</h4>
          <p className="text-xs text-slate-400 mb-4">Predicts your next phase and adjusts your focus suggestions.</p>
          <button className="px-4 py-2 bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg text-xs font-medium transition-colors">
            Log Period
          </button>
        </div>
      )}
    </div>
  );
}
