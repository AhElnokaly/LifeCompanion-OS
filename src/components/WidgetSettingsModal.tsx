// src/components/WidgetSettingsModal.tsx
import React, { useState, useEffect } from 'react';
import { X, Save, Bell, Clock, Settings2, Shield } from 'lucide-react';
import { db } from '../core/db';
import { NotificationService } from '../utils/notifications';
import { useTranslation } from '../store/useTranslation';

interface WidgetSettingsModalProps {
  widgetId: string;
  onClose: () => void;
}

export const WidgetSettingsModal: React.FC<WidgetSettingsModalProps> = ({ widgetId, onClose }) => {
  const [settings, setSettings] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const loadSettings = async () => {
      const record = await db.userSettings.get(`widget_${widgetId}`);
      if (record) {
        setSettings(record.value);
      } else {
        // Default settings based on widget
        setSettings(getDefaultSettings(widgetId));
      }
      setIsLoading(false);
    };
    loadSettings();
  }, [widgetId]);

  const getDefaultSettings = (id: string) => {
    switch (id) {
      case 'focus-engine': return { workDuration: 25, shortBreak: 5, longBreak: 15, autoStartBreaks: false };
      case 'muslim-habits': return { calculationMethod: 'egypt', asrMethod: 'shafi', notificationsEnabled: true, preAdhanAlert: 15 };
      case 'task-manager': return { defaultView: 'today', showCompleted: false };
      case 'cash-flow': return { currency: 'USD', monthlyBudget: 1000 };
      case 'water-intake': return { dailyGoal: 2500, unit: 'ml' };
      case 'reading-goals': return { quranGoal: 20, generalGoal: 50 };
      case 'nutrition-log': return { fastingGoal: 16 };
      default: return { notificationsEnabled: false };
    }
  };

  const handleSave = async () => {
    await db.userSettings.put({ key: `widget_${widgetId}`, value: settings });
    onClose();
  };

  const updateSetting = async (key: string, value: any) => {
    if (key === 'notificationsEnabled' && value === true) {
      const granted = await NotificationService.requestPermission();
      if (!granted) {
        alert('Please enable notifications in your browser settings to use this feature.');
        value = false;
      }
    }
    setSettings((prev: any) => ({ ...prev, [key]: value }));
  };

  const renderSettingsContent = () => {
    if (isLoading) return <div className="p-8 text-center text-slate-400">{t('widget.settings.loading')}</div>;

    switch (widgetId) {
      case 'focus-engine':
        return (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.workDuration')}</label>
              <input type="number" value={settings.workDuration || 25} onChange={(e) => updateSetting('workDuration', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.shortBreak')}</label>
              <input type="number" value={settings.shortBreak || 5} onChange={(e) => updateSetting('shortBreak', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium text-slate-300">{t('widget.settings.autoStartBreaks')}</span>
              <input type="checkbox" checked={settings.autoStartBreaks || false} onChange={(e) => updateSetting('autoStartBreaks', e.target.checked)} className="w-5 h-5 rounded bg-slate-800 border-slate-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900" />
            </div>
          </div>
        );
      case 'muslim-habits':
        return (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.calcMethod')}</label>
              <select value={settings.calculationMethod || 'egypt'} onChange={(e) => updateSetting('calculationMethod', e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white">
                <option value="egypt">{t('widget.settings.egypt')}</option>
                <option value="makkah">{t('widget.settings.makkah')}</option>
                <option value="mwl">{t('widget.settings.mwl')}</option>
                <option value="isna">{t('widget.settings.isna')}</option>
              </select>
            </div>
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium text-slate-300">{t('widget.settings.enableNotifications')}</span>
              <input type="checkbox" checked={settings.notificationsEnabled || false} onChange={(e) => updateSetting('notificationsEnabled', e.target.checked)} className="w-5 h-5 rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-900" />
            </div>
            {settings.notificationsEnabled && (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-300">{t('widget.settings.preAdhanAlert')}</label>
                <input type="number" value={settings.preAdhanAlert || 15} onChange={(e) => updateSetting('preAdhanAlert', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
              </div>
            )}
          </div>
        );
      case 'cash-flow':
        return (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.primaryCurrency')}</label>
              <select value={settings.currency || 'USD'} onChange={(e) => updateSetting('currency', e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white">
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="EGP">EGP (E£)</option>
                <option value="SAR">SAR (ر.س)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.monthlyBudget')}</label>
              <input type="number" value={settings.monthlyBudget || 1000} onChange={(e) => updateSetting('monthlyBudget', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
          </div>
        );
      case 'water-intake':
        return (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.dailyGoal')}</label>
              <input type="number" value={settings.dailyGoal || 2500} onChange={(e) => updateSetting('dailyGoal', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
          </div>
        );
      case 'reading-goals':
        return (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.quranGoal')}</label>
              <input type="number" value={settings.quranGoal || 20} onChange={(e) => updateSetting('quranGoal', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.generalGoal')}</label>
              <input type="number" value={settings.generalGoal || 50} onChange={(e) => updateSetting('generalGoal', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
          </div>
        );
      case 'nutrition-log':
        return (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-300">{t('widget.settings.fastingGoal')}</label>
              <input type="number" value={settings.fastingGoal || 16} onChange={(e) => updateSetting('fastingGoal', Number(e.target.value))} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white" />
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-4">
            <p className="text-sm text-slate-400">{t('widget.settings.generalSettingsFor')} {widgetId.replace('-', ' ')}.</p>
            <div className="flex items-center justify-between mt-4">
              <span className="text-sm font-medium text-slate-300">{t('widget.settings.enableNotifications')}</span>
              <input type="checkbox" checked={settings.notificationsEnabled || false} onChange={(e) => updateSetting('notificationsEnabled', e.target.checked)} className="w-5 h-5 rounded bg-slate-800 border-slate-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-800/50">
          <div className="flex items-center gap-2">
            <Settings2 size={20} className="text-blue-400" />
            <h3 className="text-lg font-bold text-white capitalize">{widgetId.replace('-', ' ')} {t('widget.settings.title')}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {renderSettingsContent()}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-800/30 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
            {t('widget.settings.cancel')}
          </button>
          <button onClick={handleSave} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-900/20 transition-colors flex items-center gap-2">
            <Save size={16} /> {t('widget.settings.save')}
          </button>
        </div>
      </div>
    </div>
  );
};
