// src/components/CycleView.tsx
import React, { useState } from 'react';
import { Heart, Calendar as CalendarIcon, Info, Droplet, Activity, Smile, X } from 'lucide-react';
import { useTranslation } from '../store/useTranslation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { motion, AnimatePresence } from 'motion/react';

export const CycleView: React.FC = () => {
  const { t } = useTranslation();
  const today = new Date().toISOString().split('T')[0];
  const [showLogModal, setShowLogModal] = useState(false);
  const [logData, setLogData] = useState({ flow: 'none', mood: 'normal', notes: '' });

  // Fetch today's cycle log from the unified health_logs table
  const currentLog = useLiveQuery(() => 
    db.health_logs
      .where('log_date').equals(today)
      .and(log => log.log_type === 'cycle' && log.deleted_at === null)
      .first()
  );

  const handleSaveLog = async () => {
    const noteData = JSON.stringify({ mood: logData.mood, notes: logData.notes });
    
    if (currentLog) {
      await db.health_logs.update(currentLog.id!, {
        value_text: logData.flow,
        note: noteData
      });
    } else {
      await db.health_logs.add({
        log_type: 'cycle',
        log_date: today,
        value_num: null,
        value_text: logData.flow,
        unit: null,
        note: noteData,
        created_at: Date.now(),
        deleted_at: null
      });
    }
    setShowLogModal(false);
  };

  const openLogModal = () => {
    if (currentLog) {
      let parsedNote = { mood: 'normal', notes: '' };
      try {
        if (currentLog.note) parsedNote = JSON.parse(currentLog.note);
      } catch (e) {}
      
      setLogData({ 
        flow: currentLog.value_text || 'none', 
        mood: parsedNote.mood || 'normal', 
        notes: parsedNote.notes || '' 
      });
    }
    setShowLogModal(true);
  };

  let parsedCurrentNote = { mood: 'normal', notes: '' };
  try {
    if (currentLog?.note) parsedCurrentNote = JSON.parse(currentLog.note);
  } catch (e) {}

  return (
    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">{t('widget.meds.cycleTracking')}</h2>
        <button className="w-10 h-10 bg-rose-500/20 text-rose-400 rounded-full flex items-center justify-center border border-rose-500/20 hover:bg-rose-500/30 transition-colors">
          <CalendarIcon size={20} />
        </button>
      </div>

      <div className="bg-gradient-to-br from-rose-500/20 to-pink-600/20 rounded-3xl p-6 border border-rose-500/20 mb-6 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10">
          <Heart size={150} className="fill-rose-500" />
        </div>
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center mb-4">
            <svg width="160" height="160" viewBox="0 0 160 160" className="-rotate-90">
              <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(244, 63, 94, 0.2)" strokeWidth="12" />
              <circle cx="80" cy="80" r="70" fill="none" stroke="#F43F5E" strokeWidth="12" strokeDasharray="439.8" strokeDashoffset="200" strokeLinecap="round" />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-black text-white leading-none">14</span>
              <span className="text-xs font-bold text-rose-300 uppercase tracking-widest mt-2">{t('calendar.day')}</span>
            </div>
          </div>
          
          <h3 className="text-xl font-bold text-white mb-1">Fertile Window</h3>
          <p className="text-sm text-rose-200">High chance of conception</p>
          
          <button 
            onClick={openLogModal}
            className="mt-6 bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-xl font-bold transition-colors shadow-lg shadow-rose-500/20 w-full"
          >
            {t('widget.meds.logPeriod')}
          </button>
        </div>
      </div>

      <h3 className="text-lg font-bold text-white mb-4">Today's Log</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div 
          onClick={openLogModal}
          className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${currentLog?.value_text && currentLog.value_text !== 'none' ? 'bg-rose-500/20 border-rose-500/30' : 'bg-[#1E293B] border-white/5 hover:bg-white/5'}`}
        >
          <Droplet size={24} className="text-rose-400" />
          <span className="text-sm font-medium text-slate-300 capitalize">{currentLog?.value_text && currentLog.value_text !== 'none' ? currentLog.value_text : 'Flow'}</span>
        </div>
        <div 
          onClick={openLogModal}
          className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${parsedCurrentNote.mood && parsedCurrentNote.mood !== 'normal' ? 'bg-yellow-500/20 border-yellow-500/30' : 'bg-[#1E293B] border-white/5 hover:bg-white/5'}`}
        >
          <Smile size={24} className="text-yellow-400" />
          <span className="text-sm font-medium text-slate-300 capitalize">{parsedCurrentNote.mood || 'Mood'}</span>
        </div>
        <div 
          onClick={openLogModal}
          className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${parsedCurrentNote.notes ? 'bg-blue-500/20 border-blue-500/30' : 'bg-[#1E293B] border-white/5 hover:bg-white/5'} col-span-2`}
        >
          <Info size={24} className="text-blue-400" />
          <span className="text-sm font-medium text-slate-300">Notes</span>
        </div>
      </div>

      <AnimatePresence>
        {showLogModal && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-4 right-4 bg-[#1E293B] rounded-3xl p-5 border border-white/10 shadow-2xl z-50"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">Log Today</h3>
              <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-2 block">Flow</label>
                <div className="flex gap-2">
                  {['none', 'light', 'medium', 'heavy'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setLogData({...logData, flow: f})}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${logData.flow === f ? 'bg-rose-500 text-white' : 'bg-[#0F172A] text-slate-400'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-2 block">Mood</label>
                <div className="flex gap-2">
                  {['happy', 'normal', 'sad', 'angry'].map(m => (
                    <button 
                      key={m}
                      onClick={() => setLogData({...logData, mood: m})}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${logData.mood === m ? 'bg-yellow-500 text-white' : 'bg-[#0F172A] text-slate-400'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <textarea 
                placeholder="Any notes?"
                value={logData.notes}
                onChange={e => setLogData({...logData, notes: e.target.value})}
                className="w-full bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-rose-500 h-24 resize-none"
              />
              <button 
                onClick={handleSaveLog}
                className="w-full py-3 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600 transition-colors"
              >
                Save Log
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
