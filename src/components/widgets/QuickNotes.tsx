// src/components/widgets/QuickNotes.tsx
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNotes } from '../../hooks/useNotes';
import { Check } from 'lucide-react';
import { useTranslation } from '../../store/useTranslation';

// +++ أضيف بناءً على طلبك +++
export function QuickNotes() {
  const { recentNotes, addNote } = useNotes();
  const [input, setInput] = useState('');
  const [showCheck, setShowCheck] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { t } = useTranslation();

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim()) {
        await addNote(input);
        setInput('');
        setShowCheck(true);
        setTimeout(() => setShowCheck(false), 1500);
      }
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col h-full">
      <div className="relative mb-4">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('widget.notes.placeholder')}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-none overflow-hidden min-h-[44px]"
          rows={1}
        />
        <AnimatePresence>
          {showCheck && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute right-3 top-3 text-emerald-500"
            >
              <Check className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar hide-scroll-bar">
        {recentNotes.map((note) => (
          <div
            key={note.id}
            className="bg-slate-50 rounded-lg p-3 min-w-[140px] max-w-[200px] flex-shrink-0 border border-slate-100"
          >
            <p className="text-xs text-slate-700 line-clamp-3 break-words">
              {note.content}
            </p>
          </div>
        ))}
        {recentNotes.length === 0 && (
          <div className="text-xs text-slate-400 px-1">{t('widget.notes.noNotes')}</div>
        )}
      </div>
    </div>
  );
}
