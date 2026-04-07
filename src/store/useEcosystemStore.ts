import { create } from 'zustand';

// +++ أضيف بناءً على طلبك +++
interface EcosystemState {
  activeTaskId: number | null;
  activeTaskTitle: string | null;
  isBreakTime: boolean;
  hydrationTrigger: number;
  financeUpdateTrigger: number;
  prayerCompletedTrigger: number;
  setActiveTask: (id: number | null, title: string | null) => void;
  setBreakTime: (isBreak: boolean) => void;
  triggerHydrationNeed: () => void;
  triggerFinanceUpdate: () => void;
  triggerPrayerCompleted: () => void;
}

export const useEcosystemStore = create<EcosystemState>((set) => ({
  activeTaskId: null,
  activeTaskTitle: null,
  isBreakTime: false,
  hydrationTrigger: 0,
  financeUpdateTrigger: 0,
  prayerCompletedTrigger: 0,
  setActiveTask: (id, title) => set({ activeTaskId: id, activeTaskTitle: title }),
  setBreakTime: (isBreak) => set({ isBreakTime: isBreak }),
  triggerHydrationNeed: () => set((state) => ({ hydrationTrigger: state.hydrationTrigger + 1 })),
  triggerFinanceUpdate: () => set((state) => ({ financeUpdateTrigger: state.financeUpdateTrigger + 1 })),
  triggerPrayerCompleted: () => set((state) => ({ prayerCompletedTrigger: state.prayerCompletedTrigger + 1 })),
}));

