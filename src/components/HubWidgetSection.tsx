import React, { useState } from 'react';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { WidgetRegistry } from '../core/WidgetRegistry';
import { useStore } from '../store/useStore';
import { Settings, Power, Plus, Info, X } from 'lucide-react';
import { WidgetSettingsModal } from './WidgetSettingsModal';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from '../store/useTranslation';

interface HubWidgetSectionProps {
  widgetIds: string[];
  title?: string;
}

export const HubWidgetSection: React.FC<HubWidgetSectionProps> = ({ widgetIds, title = "Extensions" }) => {
  const activeApps = useLiveQuery(() => db.appRegistry.where('isActive').equals(1).toArray()) || [];
  const allApps = useLiveQuery(() => db.appRegistry.toArray()) || [];
  const registryApps = WidgetRegistry.getAll();
  const { triggers, setTrigger } = useStore();
  const [configuringWidgetId, setConfiguringWidgetId] = useState<string | null>(null);
  const [infoWidgetId, setInfoWidgetId] = useState<string | null>(null);
  const { t } = useTranslation();

  const toggleApp = async (id: string, currentStatus: number) => {
    await db.appRegistry.update(id, { isActive: currentStatus ? 0 : 1 });
  };

  // Filter widgets belonging to this hub
  const hubWidgets = registryApps.filter(app => widgetIds.includes(app.id));
  
  const activeHubWidgets = hubWidgets.filter(appDef => {
    const dbApp = activeApps.find(a => a.id === appDef.id);
    if (!dbApp) return false;
    if (dbApp.visibilityMode === 'hidden') return false;
    if (dbApp.visibilityMode === 'smart' && !triggers[appDef.id]) return false;
    return true;
  });

  const inactiveHubWidgets = hubWidgets.filter(appDef => {
    const dbApp = activeApps.find(a => a.id === appDef.id);
    return !dbApp; // Not active
  });

  if (hubWidgets.length === 0) return null;

  return (
    <div className="w-full flex flex-col space-y-6 mt-8">
      {/* Active Widgets */}
      <AnimatePresence>
        {activeHubWidgets.map(appDef => {
          const Component = appDef.component;
          return (
            <motion.div 
              key={appDef.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative group w-full"
            >
              {/* Widget Controls */}
              <div className="absolute -top-3 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all z-30">
                <button 
                  className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all"
                  onClick={() => setInfoWidgetId(appDef.id)}
                  title={`Info about ${appDef.title}`}
                >
                  <Info size={14} />
                </button>
                <button 
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-full shadow-lg transition-all"
                  onClick={() => setConfiguringWidgetId(appDef.id)}
                  title={`Configure ${appDef.title}`}
                >
                  <Settings size={14} />
                </button>
                <button 
                  className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-all"
                  onClick={() => toggleApp(appDef.id, 1)}
                  title={`Disable ${appDef.title}`}
                >
                  <Power size={14} />
                </button>
              </div>

              {/* The Widget Itself */}
              <div className="w-full transition-all duration-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md border border-slate-200/50 bg-white">
                <Component mode="expanded" setTriggerActive={(active) => setTrigger(appDef.id, active)} />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Discover / Inactive Widgets */}
      {inactiveHubWidgets.length > 0 && (
        <div className="pt-4 border-t border-slate-200/50">
          <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase mb-4 px-2">
            {t('hub.discover')} {title}
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {inactiveHubWidgets.map(appDef => (
              <div 
                key={appDef.id} 
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:bg-slate-50 transition-colors shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg flex-shrink-0">
                    {appDef.icon ? appDef.icon : appDef.title.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-slate-800">{appDef.title}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{appDef.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleApp(appDef.id, 0)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 hover:bg-[#1565C0] hover:text-white transition-colors flex items-center justify-center flex-shrink-0"
                >
                  <Plus size={16} strokeWidth={3} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {configuringWidgetId && (
        <WidgetSettingsModal 
          widgetId={configuringWidgetId} 
          onClose={() => setConfiguringWidgetId(null)} 
        />
      )}

      {/* Info Modal */}
      {infoWidgetId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2rem] p-6 w-full max-w-sm shadow-2xl relative"
          >
            <button 
              onClick={() => setInfoWidgetId(null)} 
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-full transition-colors"
            >
              <X size={16} />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
              <Info size={24} />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">
              {registryApps.find(a => a.id === infoWidgetId)?.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {registryApps.find(a => a.id === infoWidgetId)?.description || 'No description available for this app.'}
            </p>
          </motion.div>
        </div>
      )}
    </div>
  );
};
