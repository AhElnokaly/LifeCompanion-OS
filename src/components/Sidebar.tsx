import React from 'react';
import { Sparkles, X, Zap, MessageSquare, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';

// +++ تم التعديل بناءً على طلبك (تحويل القائمة اليمنى لمساعد ذكي) +++
export const Sidebar: React.FC = () => {
  const { isSidebarOpen, setSidebarOpen } = useStore();

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed top-24 right-0 bg-[#1E293B]/80 backdrop-blur-md p-2 rounded-l-xl text-[#38BDF8] z-40 shadow-lg border border-r-0 border-white/10 hover:bg-[#1E293B] transition-colors"
      >
        <Sparkles size={24} /> {/* +++ تم تغيير الأيقونة +++ */}
      </button>

      {/* Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      >
        {/* Sidebar Panel (Glassmorphism) */}
        <div
          className={`absolute top-0 right-0 w-80 h-full flex flex-col transition-transform duration-300 shadow-2xl ${
            isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.85)', // #0F172A at 85%
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          onClick={e => e.stopPropagation()}
        >
          <div className="p-6 flex justify-between items-center border-b border-white/10 sticky top-0 bg-[#0F172A]/90 z-10">
            <h2 className="text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
              <Sparkles size={20} className="text-[#38BDF8]" /> AI Assistant
            </h2>
            <button onClick={() => setSidebarOpen(false)} className="text-[#94A3B8] hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>
          
          <div className="p-4 flex flex-col gap-6 flex-1 overflow-y-auto">
            
            {/* Morning Briefing */}
            <div className="bg-gradient-to-br from-[#38BDF8]/10 to-transparent p-4 rounded-2xl border border-[#38BDF8]/20">
              <h3 className="text-sm font-semibold text-[#38BDF8] mb-2">Daily Briefing</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Good morning! You have 3 tasks scheduled today. Your focus score was high yesterday, keep it up!
              </p>
            </div>

            {/* Smart Suggestions */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Zap size={14} /> Smart Suggestions
              </h3>
              
              <div className="bg-white/5 p-3 rounded-xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
                <p className="text-sm text-slate-200 mb-2">You have a free block between 2 PM and 4 PM. Want to schedule your reading session?</p>
                <button className="text-xs text-[#38BDF8] font-medium flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Schedule Now <ArrowRight size={12} />
                </button>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
                <p className="text-sm text-slate-200 mb-2">You've been working for 2 hours. Time for a quick 5-minute stretch?</p>
                <button className="text-xs text-emerald-400 font-medium flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Start Timer <ArrowRight size={12} />
                </button>
              </div>
            </div>

          </div>

          {/* Quick Chat Input */}
          <div className="p-4 border-t border-white/10 bg-[#0F172A]/90">
            <div className="bg-black/40 rounded-xl p-3 flex items-center gap-3 border border-white/10 focus-within:border-[#38BDF8]/50 transition-colors">
              <MessageSquare size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Ask me anything..." 
                className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-slate-500"
              />
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
