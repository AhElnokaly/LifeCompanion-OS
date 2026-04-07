import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PerformanceMode = 'lite' | 'balanced' | 'high';
export type CalendarType = 'gregorian' | 'hijri' | 'coptic';
export type ClockType = 'digital' | 'analog';
export type ThemeMode = 'dynamic' | 'dark' | 'light' | 'pink' | 'heart' | 'bold' | 'metalic' | 'custom' | 'emotional' | 'natural';
export type AppLanguage = 'ar' | 'en';
export type PrayerCalculationMethod = 'Egyptian' | 'MuslimWorldLeague' | 'NorthAmerica' | 'UmmAlQura' | 'Gulf' | 'Kuwait' | 'Qatar' | 'Singapore' | 'Tehran' | 'Turkey';

interface SettingsState {
  performanceMode: PerformanceMode;
  selectedCalendar: CalendarType;
  clockType: ClockType;
  themeMode: ThemeMode;
  language: AppLanguage;
  prayerCalculationMethod: PrayerCalculationMethod;
  setPerformanceMode: (mode: PerformanceMode) => void;
  setSelectedCalendar: (cal: CalendarType) => void;
  setClockType: (clock: ClockType) => void;
  setThemeMode: (theme: ThemeMode) => void;
  setLanguage: (lang: AppLanguage) => void;
  setPrayerCalculationMethod: (method: PrayerCalculationMethod) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      performanceMode: 'balanced',
      selectedCalendar: 'gregorian',
      clockType: 'digital',
      themeMode: 'dynamic',
      language: 'en',
      prayerCalculationMethod: 'Egyptian',
      setPerformanceMode: (mode) => {
        set({ performanceMode: mode });
        if (mode === 'lite') {
          document.documentElement.classList.add('low-spec');
        } else {
          document.documentElement.classList.remove('low-spec');
        }
      },
      setSelectedCalendar: (cal) => set({ selectedCalendar: cal }),
      setClockType: (clock) => set({ clockType: clock }),
      setThemeMode: (theme) => {
        set({ themeMode: theme });
        // Apply theme class to html element
        document.documentElement.className = document.documentElement.className.replace(/theme-\w+/g, '');
        document.documentElement.classList.add(`theme-${theme}`);
      },
      setLanguage: (lang) => {
        set({ language: lang });
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
      },
      setPrayerCalculationMethod: (method) => set({ prayerCalculationMethod: method }),
    }),
    {
      name: 'life-companion-settings',
    }
  )
);
