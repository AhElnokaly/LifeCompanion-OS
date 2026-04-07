import { create } from 'zustand';

// +++ أضيف بناءً على طلبك +++
export type Tab = 'calendar' | 'work' | 'add' | 'muslim' | 'finance' | 'settings';
export type CalendarSystem = 'gregorian' | 'hijri' | 'coptic';

interface GlobalState {
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  isLeftSidebarOpen: boolean;
  setLeftSidebarOpen: (isOpen: boolean) => void;
  triggers: Record<string, boolean>;
  setTrigger: (id: string, active: boolean) => void;
  celestialTimes: { sunrise: Date | null; sunset: Date | null };
  setCelestialTimes: (times: { sunrise: Date | null; sunset: Date | null }) => void;
  currentTab: Tab;
  previousTab: Tab;
  setCurrentTab: (tab: Tab) => void;
  activeCalendarMode: CalendarSystem;
  setActiveCalendarMode: (cal: CalendarSystem) => void;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}

export const useStore = create<GlobalState>((set) => ({
  isSidebarOpen: false,
  setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
  isLeftSidebarOpen: false,
  setLeftSidebarOpen: (isOpen) => set({ isLeftSidebarOpen: isOpen }),
  triggers: {},
  setTrigger: (id, active) => set((state) => ({
    triggers: { ...state.triggers, [id]: active }
  })),
  celestialTimes: { sunrise: null, sunset: null },
  setCelestialTimes: (times) => set({ celestialTimes: times }),
  currentTab: 'calendar',
  previousTab: 'calendar',
  setCurrentTab: (tab) => set((state) => ({ 
    previousTab: state.currentTab !== 'add' ? state.currentTab : state.previousTab,
    currentTab: tab 
  })),
  activeCalendarMode: 'gregorian',
  setActiveCalendarMode: (cal) => set({ activeCalendarMode: cal }),
  selectedDate: new Date(),
  setSelectedDate: (date) => set({ selectedDate: date }),
}));
