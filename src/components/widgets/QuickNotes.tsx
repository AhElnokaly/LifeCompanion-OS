import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNotes } from '../../hooks/useNotes';
import { Check } from 'lucide-react';

// +++ أضيف بناءً على طلبك +++
export function QuickNotes() {
  const { recentNotes, addNote } = useNotes();
  const [input, setInput] = useState('');
  const [showCheck, setShowCheck] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
    <div className="bg-sky-900/30 backdrop-blur-md rounded-2xl border border-sky-500/20 p-5 flex flex-col h-full">
      <div className="relative mb-4">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Jot down a thought..."
          className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500/50 resize-none overflow-hidden min-h-[44px]"
          rows={1}
        />
        <AnimatePresence>
          {showCheck && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute right-3 top-3 text-emerald-400"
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
            className="bg-[#0F172A] rounded-lg p-3 min-w-[140px] max-w-[200px] flex-shrink-0 border border-white/5"
          >
            <p className="text-xs text-slate-300 line-clamp-3 break-words">
              {note.content}
            </p>
          </div>
        ))}
        {recentNotes.length === 0 && (
          <div className="text-xs text-slate-500 px-1">No recent notes.</div>
        )}
      </div>
    </div>
  );
}
