import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Bookmark, Settings2, ChevronRight, Plus, X } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../core/db';
import { useTranslation } from '../../store/useTranslation';

export const QuranTracker: React.FC = () => {
  const { t } = useTranslation();
  const [showAddBookmark, setShowAddBookmark] = useState(false);
  const [newBookmark, setNewBookmark] = useState({ surah: 1, ayah: 1, note: '' });

  // Fetch state and bookmarks
  const quranState = useLiveQuery(() => db.quran_state.toCollection().first());
  const bookmarks = useLiveQuery(() => db.quran_bookmarks.filter(b => b.deleted_at === null).reverse().sortBy('created_at')) || [];

  // Initialize state if not exists
  useEffect(() => {
    const init = async () => {
      const count = await db.quran_state.count();
      if (count === 0) {
        await db.quran_state.add({
          last_surah: 1,
          last_ayah: 1,
          last_read_at: null,
          qari: 'mishary',
          font_size: 18,
          night_mode: 0,
          reading_streak: 0,
          widget_enabled: 1
        });
      }
    };
    init();
  }, []);

  const handleUpdateLastRead = async (surah: number, ayah: number) => {
    if (quranState && quranState.id) {
      await db.quran_state.update(quranState.id, {
        last_surah: surah,
        last_ayah: ayah,
        last_read_at: Date.now()
      });
    }
  };

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.quran_bookmarks.add({
      surah: newBookmark.surah,
      ayah: newBookmark.ayah,
      note: newBookmark.note || null,
      created_at: Date.now(),
      deleted_at: null
    });
    setShowAddBookmark(false);
    setNewBookmark({ surah: 1, ayah: 1, note: '' });
  };

  const handleDeleteBookmark = async (id: number) => {
    await db.quran_bookmarks.update(id, { deleted_at: Date.now() });
  };

  return (
    <div className="space-y-6">
      {/* Last Read Card */}
      <div className="bg-gradient-to-br from-[#1B5E20] to-[#0d3b11] rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute -right-6 -bottom-6 opacity-10">
          <BookOpen size={120} />
        </div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
              <BookOpen size={12} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Last Read</span>
            </div>
            <button className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 hover:bg-white/20 transition-colors">
              <Settings2 size={14} />
            </button>
          </div>
          
          <div>
            <h2 className="text-3xl font-black mb-1">Surah {quranState?.last_surah || 1}</h2>
            <p className="text-sm font-bold opacity-80 uppercase tracking-widest">Ayah {quranState?.last_ayah || 1}</p>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button 
              onClick={() => handleUpdateLastRead(quranState?.last_surah || 1, (quranState?.last_ayah || 1) + 1)}
              className="flex-1 bg-white text-[#1B5E20] py-3 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg hover:bg-slate-50 transition-colors"
            >
              Continue Reading
            </button>
          </div>
        </div>
      </div>

      {/* Bookmarks Section */}
      <div>
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
            Bookmarks
          </h3>
          <button 
            onClick={() => setShowAddBookmark(true)}
            className="p-2 bg-[#1B5E20] text-white rounded-xl transition-colors shadow-md shadow-emerald-500/20"
          >
            <Plus size={16} />
          </button>
        </div>

        <AnimatePresence>
          {showAddBookmark && (
            <motion.form 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              onSubmit={handleAddBookmark}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-slate-800 text-sm uppercase tracking-widest">New Bookmark</h4>
                <button type="button" onClick={() => setShowAddBookmark(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={16} />
                </button>
              </div>
              
              <div className="flex gap-3 mb-3">
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Surah</label>
                  <input 
                    type="number" 
                    min="1" max="114"
                    value={newBookmark.surah}
                    onChange={e => setNewBookmark({...newBookmark, surah: parseInt(e.target.value) || 1})}
                    className="w-full text-sm font-bold text-slate-800 bg-slate-50 border-none focus:ring-0 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Ayah</label>
                  <input 
                    type="number" 
                    min="1"
                    value={newBookmark.ayah}
                    onChange={e => setNewBookmark({...newBookmark, ayah: parseInt(e.target.value) || 1})}
                    className="w-full text-sm font-bold text-slate-800 bg-slate-50 border-none focus:ring-0 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <input 
                type="text" 
                placeholder="Note (Optional)..." 
                value={newBookmark.note}
                onChange={e => setNewBookmark({...newBookmark, note: e.target.value})}
                className="w-full text-xs font-medium text-slate-600 placeholder-slate-400 border-none focus:ring-0 p-0 mb-4 bg-slate-50 rounded-xl px-3 py-2"
              />

              <button type="submit" className="w-full text-xs font-bold text-white bg-[#1B5E20] px-4 py-3 rounded-xl shadow-sm hover:bg-[#154a19] transition-colors">
                Save Bookmark
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="space-y-3">
          {bookmarks.length === 0 && !showAddBookmark ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-300">
              <Bookmark size={48} className="opacity-20 mb-4" />
              <p className="text-xs font-bold uppercase tracking-widest">No bookmarks yet.</p>
            </div>
          ) : (
            bookmarks.map(bookmark => (
              <motion.div 
                key={bookmark.id} 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Bookmark size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 tracking-tight">
                      Surah {bookmark.surah}, Ayah {bookmark.ayah}
                    </h4>
                    {bookmark.note && (
                      <p className="text-[10px] font-medium text-slate-500 mt-0.5 truncate max-w-[200px]">
                        {bookmark.note}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleDeleteBookmark(bookmark.id!)}
                    className="text-slate-300 hover:text-rose-500 transition-colors p-2 opacity-0 group-hover:opacity-100"
                  >
                    <X size={16} />
                  </button>
                  <button className="text-slate-300 hover:text-[#1B5E20] transition-colors p-2">
                    <ChevronRight size={20} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
