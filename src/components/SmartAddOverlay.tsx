import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Droplet, Pill, FileText, Moon, X, ArrowUp, CheckCircle2, Briefcase, Wallet, Sparkles, Heart } from 'lucide-react';
import { useStore } from '../store/useStore';
import { db } from '../core/db';
import { useTranslation } from '../store/useTranslation';

export const SmartAddOverlay: React.FC = () => {
  const { currentTab, setCurrentTab, previousTab, setActiveApp } = useStore();
  const [inputValue, setInputValue] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { t } = useTranslation();

  const isOpen = currentTab === 'add';

  useEffect(() => {
    if (isOpen) {
      setInputValue('');
      setIsSuccess(false);
      // Don't auto-focus to allow seeing the quick actions first
    }
  }, [isOpen]);

  const handleClose = () => {
    setCurrentTab(previousTab);
  };

  const processSmartInput = (text: string) => {
    let category = 'General Task';
    let sourceApp = 'work-manager';
    let startTime = Date.now();
    
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('water') || lowerText.includes('شرب') || lowerText.includes('ماء')) {
      category = 'Water Intake';
      sourceApp = 'water-intake';
    } else if (lowerText.includes('medication') || lowerText.includes('دواء') || lowerText.includes('حبة')) {
      category = 'Medication';
      sourceApp = 'health';
    } else if (lowerText.includes('prayer') || lowerText.includes('صلاة') || lowerText.includes('مسجد')) {
      category = 'Muslim Habits';
      sourceApp = 'muslim-habits';
    } else if (lowerText.includes('work') || lowerText.includes('عمل') || lowerText.includes('شغل') || lowerText.includes('project')) {
      category = 'Work Task';
      sourceApp = 'work-manager';
    } else if (lowerText.includes('buy') || lowerText.includes('شراء') || lowerText.includes('دفع') || lowerText.includes('pay') || lowerText.includes('$')) {
      category = 'Finance';
      sourceApp = 'finance-tracker';
    } else if (lowerText.startsWith('note:') || lowerText.includes('ملاحظة')) {
      category = 'Quick Note';
      sourceApp = 'notes';
    }

    if (lowerText.includes('tomorrow') || lowerText.includes('غدا') || lowerText.includes('بكرة')) {
      startTime += 24 * 60 * 60 * 1000;
    }
    
    const timeMatch = lowerText.match(/(\d{1,2})\s*(am|pm)|الساعة\s*(\d{1,2})/);
    if (timeMatch) {
      const date = new Date(startTime);
      let hours = parseInt(timeMatch[1] || timeMatch[3], 10);
      if (timeMatch[2] === 'pm' && hours < 12) hours += 12;
      if (timeMatch[2] === 'am' && hours === 12) hours = 0;
      if (timeMatch[3]) {
        if (hours < 12 && date.getHours() > 12) hours += 12; 
      }
      date.setHours(hours, 0, 0, 0);
      startTime = date.getTime();
    }

    return { category, sourceApp, startTime };
  };

  const handleCreate = async () => {
    if (!inputValue.trim()) return;

    const { category, sourceApp, startTime } = processSmartInput(inputValue);

    try {
      if (sourceApp === 'finance-tracker') {
        const amountMatch = inputValue.match(/\$?(\d+(\.\d{1,2})?)/);
        const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
        await db.financeLog.add({
          amount,
          type: 'expense',
          category: inputValue.replace(/\$?(\d+(\.\d{1,2})?)/, '').trim() || 'General',
          date: startTime
        });
      } else if (sourceApp === 'work-manager') {
        await db.tasks.add({
          title: inputValue,
          isCompleted: false,
          priority: 1,
          pomodorosEstimated: 1,
          pomodorosCompleted: 0
        });
      } else {
        await db.globalEvents.add({
          title: inputValue,
          startTime: startTime,
          sourceApp: sourceApp,
          duration: 60,
          isCompleted: false,
          priority: 1
        });
      }

      if (navigator.vibrate) navigator.vibrate(50);
      setIsSuccess(true);
      setTimeout(() => handleClose(), 1000);
    } catch (error) {
      console.error("Failed to add entry:", error);
    }
  };

  const directActions = [
    { icon: Briefcase, label: t('work.tasks'), color: 'text-amber-600', bg: 'bg-amber-50', action: () => { handleClose(); setActiveApp('work'); } },
    { icon: Wallet, label: t('tab.finance.title'), color: 'text-rose-500', bg: 'bg-rose-50', action: () => { handleClose(); setActiveApp('finance'); } },
    { icon: Moon, label: t('tab.muslim.title'), color: 'text-emerald-600', bg: 'bg-emerald-50', action: () => { handleClose(); setActiveApp('muslim'); } },
    { icon: Pill, label: t('widget.meds.title'), color: 'text-blue-500', bg: 'bg-blue-50', action: () => { handleClose(); setActiveApp('medications'); } },
    { icon: Heart, label: t('widget.meds.cycle'), color: 'text-pink-500', bg: 'bg-pink-50', action: () => { handleClose(); setActiveApp('cycle'); } },
    { icon: Droplet, label: t('smartAdd.water'), color: 'text-sky-500', bg: 'bg-sky-50', action: () => { setInputValue(t('smartAdd.waterText')); inputRef.current?.focus(); } },
  ];

  const { category } = processSmartInput(inputValue);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex flex-col justify-end bg-slate-900/60 backdrop-blur-2xl"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="w-full bg-white rounded-t-[3rem] p-6 pb-safe shadow-[0_-20px_60px_rgba(0,0,0,0.1)] border-t border-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {isSuccess ? (
              <div className="flex flex-col items-center justify-center py-16">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-200"
                >
                  <CheckCircle2 size={40} strokeWidth={3} />
                </motion.div>
                <h3 className="text-xl font-black text-slate-800 mt-6 uppercase tracking-tight">{t('smartAdd.entryAdded')}</h3>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 text-[#1565C0] rounded-xl flex items-center justify-center">
                      <Sparkles size={18} />
                    </div>
                    <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">{t('smartAdd.title')}</h2>
                  </div>
                  <button onClick={handleClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                    <X size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  {directActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={action.action}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-3xl transition-all ${action.bg} ${action.color} hover:scale-105 active:scale-95 border border-white/50 shadow-sm`}
                    >
                      <action.icon size={24} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">{action.label}</span>
                    </button>
                  ))}
                </div>

                <div className="relative mb-6">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleCreate())}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={t('smartAdd.placeholder')}
                    className="w-full text-lg font-bold text-slate-800 placeholder-slate-300 bg-slate-50/50 rounded-[2rem] p-5 outline-none resize-none min-h-[100px] border-2 border-transparent focus:border-blue-100 transition-all"
                  />
                  
                  <AnimatePresence>
                    {inputValue && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-4 left-5 flex items-center gap-2 px-3 py-1.5 bg-white shadow-sm border border-slate-100 rounded-full"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('smartAdd.detected')}: {category}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={handleCreate}
                  disabled={!inputValue.trim()}
                  className={`w-full py-4 rounded-[2rem] font-black text-white transition-all flex items-center justify-center gap-3 shadow-2xl ${
                    inputValue.trim() ? 'bg-[#1565C0] shadow-blue-200 hover:bg-[#0D47A1]' : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <span className="uppercase tracking-widest">{t('smartAdd.createEntry')}</span>
                  <ArrowUp size={20} strokeWidth={3} />
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
