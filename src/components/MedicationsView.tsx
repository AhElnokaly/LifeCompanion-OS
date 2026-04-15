// src/components/MedicationsView.tsx
import React, { useState } from 'react';
import { Pill, Plus, Check, Clock, Calendar as CalendarIcon, ChevronRight, X, Trash2 } from 'lucide-react';
import { useTranslation } from '../store/useTranslation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';
import { motion, AnimatePresence } from 'motion/react';

export const MedicationsView: React.FC = () => {
  const { t } = useTranslation();
  const [showAdd, setShowAdd] = useState(false);
  const [newMed, setNewMed] = useState({ name: '', dose: '', time: '08:00' });

  const today = new Date().toISOString().split('T')[0];

  // We keep the legacy medications table for definitions, but use health_logs for tracking
  const medications = useLiveQuery(() => db.medications.where('isActive').equals(1).toArray()) || [];
  
  // Fetch today's medication logs from the unified health_logs table
  const logs = useLiveQuery(() => 
    db.health_logs
      .where('log_date').equals(today)
      .and(log => log.log_type === 'medication' && log.deleted_at === null)
      .toArray()
  ) || [];

  const toggleMed = async (medId: number, medName: string) => {
    const existingLog = logs.find(l => l.value_num === medId);
    if (existingLog) {
      // Toggle by soft deleting or restoring? The PDF says "deleted_at". 
      // If it's already logged, we can just delete the log to "untake" it.
      await db.health_logs.delete(existingLog.id!);
    } else {
      await db.health_logs.add({
        log_type: 'medication',
        log_date: today,
        value_num: medId,
        value_text: medName,
        unit: null,
        note: null,
        created_at: Date.now(),
        deleted_at: null
      });
    }
  };

  const handleAddMed = async () => {
    if (!newMed.name || !newMed.dose || !newMed.time) return;
    await db.medications.add({
      name: newMed.name,
      dose: newMed.dose,
      time: newMed.time,
      isActive: true
    });
    setNewMed({ name: '', dose: '', time: '08:00' });
    setShowAdd(false);
  };

  const handleDeleteMed = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await db.medications.update(id, { isActive: false });
  };

  const takenCount = logs.length;
  const totalCount = medications.length;
  const progress = totalCount === 0 ? 0 : (takenCount / totalCount) * 100;

  return (
    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">{t('widget.meds.title')}</h2>
        <button 
          onClick={() => setShowAdd(true)}
          className="w-10 h-10 bg-[#10B981] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#059669] transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="bg-[#1E293B] rounded-3xl p-5 border border-white/5 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center">
            <Pill size={24} className="text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Today's Schedule</h3>
            <p className="text-sm text-slate-400">{takenCount} of {totalCount} taken</p>
          </div>
        </div>
        
        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500 transition-all duration-500" 
            style={{ width: `${progress}%` }} 
          />
        </div>
      </div>

      <div className="space-y-3">
        {medications.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <Pill size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-xs font-bold uppercase tracking-widest">No medications added yet.</p>
          </div>
        ) : (
          medications.map(med => {
            const isTaken = logs.some(l => l.value_num === med.id);
            return (
              <div 
                key={med.id}
                onClick={() => toggleMed(med.id!, med.name)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                  isTaken ? 'bg-blue-500/10 border-blue-500/20' : 'bg-[#1E293B] border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    isTaken ? 'bg-blue-500 border-blue-500' : 'border-slate-500'
                  }`}>
                    {isTaken && <Check size={14} className="text-white" />}
                  </div>
                  <div>
                    <h4 className={`font-bold ${isTaken ? 'text-blue-400 line-through opacity-70' : 'text-white'}`}>
                      {med.name}
                    </h4>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1"><Pill size={12} /> {med.dose}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {med.time}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => handleDeleteMed(med.id!, e)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                  <ChevronRight size={20} className="text-slate-500" />
                </div>
              </div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-4 right-4 bg-[#1E293B] rounded-3xl p-5 border border-white/10 shadow-2xl z-50"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">Add Medication</h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="Medication Name" 
                value={newMed.name}
                onChange={e => setNewMed({...newMed, name: e.target.value})}
                className="w-full bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#10B981]"
              />
              <div className="flex gap-3">
                <input 
                  type="text" 
                  placeholder="Dose (e.g., 1 Pill)" 
                  value={newMed.dose}
                  onChange={e => setNewMed({...newMed, dose: e.target.value})}
                  className="flex-1 bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#10B981]"
                />
                <input 
                  type="time" 
                  value={newMed.time}
                  onChange={e => setNewMed({...newMed, time: e.target.value})}
                  className="w-32 bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#10B981]"
                />
              </div>
              <button 
                onClick={handleAddMed}
                className="w-full py-3 bg-[#10B981] text-white rounded-xl font-bold hover:bg-[#059669] transition-colors mt-2"
              >
                Save Medication
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
