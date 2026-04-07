import React, { useState, useEffect } from 'react';
import { useSettingsStore, PerformanceMode } from '../store/useSettingsStore';
import { useTranslation } from '../store/useTranslation';
import { db } from '../core/db';
import { User, Palette, Cpu, Database, Download, Upload, Zap, Battery, Activity, Globe } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { performanceMode, setPerformanceMode } = useSettingsStore();
  const { language, setLanguage, t } = useTranslation();
  const [memoryInfo, setMemoryInfo] = useState<number | null>(null);

  useEffect(() => {
    // navigator.deviceMemory gives device RAM in GB (approximate)
    if ('deviceMemory' in navigator) {
      setMemoryInfo((navigator as any).deviceMemory);
    }
  }, []);

  const handleExport = async () => {
    try {
      const tables = db.tables;
      const data: Record<string, any[]> = {};
      
      for (const table of tables) {
        data[table.name] = await table.toArray();
      }
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lifecompanion_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data.');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        await db.transaction('rw', db.tables, async () => {
          for (const table of db.tables) {
            if (data[table.name]) {
              await table.clear();
              await table.bulkAdd(data[table.name]);
            }
          }
        });
        
        alert('Data imported successfully!');
        window.location.reload();
      } catch (error) {
        console.error('Import failed:', error);
        alert('Failed to import data. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  const modes: { id: PerformanceMode; label: string; icon: any; desc: string }[] = [
    { id: 'lite', label: t('perf.lite'), icon: Battery, desc: t('perf.liteDesc') },
    { id: 'balanced', label: t('perf.balanced'), icon: Activity, desc: t('perf.balancedDesc') },
    { id: 'high', label: t('perf.high'), icon: Zap, desc: t('perf.highDesc') }
  ];

  return (
    <div className={`flex-1 overflow-y-auto p-4 space-y-6 pb-24 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">{t('settings.title')}</h2>

      {/* Language Section */}
      <section className="bg-white/60 dark:bg-[#1E293B]/60 backdrop-blur-xl rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Globe className="text-indigo-500" size={20} />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{t('settings.language')}</h3>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setLanguage('en')}
            className={`flex-1 py-3 rounded-xl font-semibold transition-colors text-sm ${
              language === 'en' 
                ? 'bg-indigo-500 text-white shadow-md' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t('settings.english')}
          </button>
          <button
            onClick={() => setLanguage('ar')}
            className={`flex-1 py-3 rounded-xl font-semibold transition-colors text-sm ${
              language === 'ar' 
                ? 'bg-indigo-500 text-white shadow-md' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t('settings.arabic')}
          </button>
        </div>
      </section>

      {/* Account Section */}
      <section className="bg-white/60 dark:bg-[#1E293B]/60 backdrop-blur-xl rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <User className="text-[#38BDF8]" size={20} />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{t('settings.account')}</h3>
        </div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {t('settings.accountDesc')}
        </div>
      </section>

      {/* Appearance Section */}
      <section className="bg-white/60 dark:bg-[#1E293B]/60 backdrop-blur-xl rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Palette className="text-emerald-400" size={20} />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{t('settings.appearance')}</h3>
        </div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {t('settings.appearanceDesc')}
        </div>
      </section>

      {/* System Performance Section */}
      <section className="bg-white/60 dark:bg-[#1E293B]/60 backdrop-blur-xl rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Cpu className="text-rose-400" size={20} />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{t('settings.performance')}</h3>
          </div>
          {memoryInfo && (
            <span className="text-xs font-bold text-slate-500 bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded-full">
              ~{memoryInfo}GB RAM
            </span>
          )}
        </div>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          {t('settings.performanceDesc')}
        </p>

        <div className="grid grid-cols-1 gap-3">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isActive = performanceMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setPerformanceMode(mode.id)}
                className={`flex items-center p-3 rounded-xl border transition-all ${language === 'ar' ? 'text-right' : 'text-left'} ${
                  isActive 
                    ? 'bg-[#38BDF8]/10 border-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.1)]' 
                    : 'bg-slate-50 dark:bg-slate-800/50 border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className={`p-2 rounded-lg ${language === 'ar' ? 'ml-3' : 'mr-3'} ${isActive ? 'bg-[#38BDF8] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <div className={`font-semibold text-sm ${isActive ? 'text-[#38BDF8]' : 'text-slate-700 dark:text-slate-300'}`}>
                    {mode.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {mode.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Data Section */}
      <section className="bg-white/60 dark:bg-[#1E293B]/60 backdrop-blur-xl rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Database className="text-amber-400" size={20} />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{t('settings.data')}</h3>
        </div>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          {t('settings.dataDesc')}
        </p>

        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-xl font-semibold hover:bg-slate-700 transition-colors text-sm"
          >
            <Download size={16} /> {t('settings.export')}
          </button>
          
          <label className="flex-1 flex items-center justify-center gap-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 py-3 rounded-xl font-semibold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer text-sm">
            <Upload size={16} /> {t('settings.import')}
            <input 
              type="file" 
              accept=".json" 
              onChange={handleImport} 
              className="hidden" 
            />
          </label>
        </div>
      </section>
    </div>
  );
};
