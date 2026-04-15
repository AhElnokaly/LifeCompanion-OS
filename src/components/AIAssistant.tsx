// src/components/AIAssistant.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, X, MessageSquare, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAIStore } from '../store/useAIStore';
import { useTranslation } from '../store/useTranslation';

export const AIAssistant: React.FC = () => {
  const { insights, isAssistantOpen, setAssistantOpen, fetchInsights, markAsRead } = useAIStore();
  const [chatInput, setChatInput] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    fetchInsights();
    const interval = setInterval(fetchInsights, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [fetchInsights]);

  return (
    <>
      {/* Floating Button */}
      <motion.button
        className="fixed bottom-24 right-6 w-14 h-14 bg-[#1565C0] text-white rounded-full shadow-2xl flex items-center justify-center z-[100] border-2 border-white/20"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setAssistantOpen(!isAssistantOpen)}
      >
        <Bot size={28} />
        {insights.length > 0 && (
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
            {insights.length}
          </span>
        )}
      </motion.button>

      {/* Assistant Panel */}
      <AnimatePresence>
        {isAssistantOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-40 right-6 w-[350px] max-h-[500px] bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] z-[101] flex flex-col overflow-hidden border border-slate-100"
          >
            {/* Header */}
            <div className="p-4 bg-[#1565C0] text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="text-blue-200" />
                <span className="font-bold">{t('ai.companion')}</span>
              </div>
              <button onClick={() => setAssistantOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
              {insights.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('ai.recentInsights')}</p>
                  {insights.map((insight) => (
                    <motion.div
                      key={insight.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm relative group"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          insight.type === 'alert' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {insight.type}
                        </span>
                        <button 
                          onClick={() => insight.id && markAsRead(insight.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-300 hover:text-emerald-500"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">{insight.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{insight.body}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-center space-y-2">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                    <MessageSquare size={24} />
                  </div>
                  <p className="text-sm font-medium text-slate-400">{t('ai.allGood')}</p>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-100">
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('ai.askAnything')}
                  className="w-full pl-4 pr-10 py-3 bg-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#1565C0] text-white rounded-xl flex items-center justify-center shadow-lg">
                  <MessageSquare size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
