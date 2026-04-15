// src/components/widgets/MoodReflector.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../core/db';
import { useEcosystemStore } from '../../store/useEcosystemStore';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function MoodReflector() {
  const prayerCompletedTrigger = useEcosystemStore((state) => state.prayerCompletedTrigger);
  const [isSpiritualContext, setIsSpiritualContext] = useState(false);
  const [loggedMood, setLoggedMood] = useState<number | null>(null);
  const { t } = useTranslation();

  const emojis = [
    { value: 1, label: '😞' },
    { value: 2, label: '😕' },
    { value: 3, label: '😐' },
    { value: 4, label: '🙂' },
    { value: 5, label: '🤩' },
  ];

  useEffect(() => {
    if (prayerCompletedTrigger > 0) {
      setIsSpiritualContext(true);
      setLoggedMood(null); // Reset to allow logging again
      const timer = setTimeout(() => setIsSpiritualContext(false), 30000); // Revert after 30s
      return () => clearTimeout(timer);
    }
  }, [prayerCompletedTrigger]);

  const handleMoodLog = async (value: number) => {
    await db.mindLogs.add({
      mood: value,
      timestamp: Date.now(),
    });
    setLoggedMood(value);
    setTimeout(() => {
      setIsSpiritualContext(false);
    }, 2000);
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center justify-center h-full transition-all duration-700 ${
      isSpiritualContext ? 'shadow-[0_0_20px_rgba(52,211,153,0.15)] border-emerald-200' : ''
    }`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={isSpiritualContext ? 'spiritual' : 'normal'}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className="text-center mb-6"
        >
          {isSpiritualContext ? (
            <p className="text-sm font-medium text-emerald-600 leading-relaxed">
              {t('widget.mood.prayerPrompt')}
            </p>
          ) : (
            <p className="text-sm font-medium text-slate-600">
              {t('widget.mood.prompt')}
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between w-full max-w-[220px]">
        {emojis.map((emoji) => (
          <motion.button
            key={emoji.value}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleMoodLog(emoji.value)}
            className={`text-2xl transition-all duration-300 ${
              loggedMood === emoji.value 
                ? 'scale-125 drop-shadow-[0_0_10px_rgba(0,0,0,0.1)] grayscale-0' 
                : loggedMood !== null 
                  ? 'opacity-30 grayscale' 
                  : 'opacity-80 hover:opacity-100 grayscale-[0.5] hover:grayscale-0'
            }`}
          >
            {emoji.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
