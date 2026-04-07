import { create } from 'zustand';

// +++ أضيف بناءً على طلبك +++
interface FinanceState {
  recalculateTrigger: number;
  triggerRecalculate: () => void;
  lastAction: 'expense' | 'income' | 'savings' | null;
  setLastAction: (action: 'expense' | 'income' | 'savings' | null) => void;
}

export const useFinanceStore = create<FinanceState>((set) => ({
  recalculateTrigger: 0,
  triggerRecalculate: () => set((state) => ({ recalculateTrigger: state.recalculateTrigger + 1 })),
  lastAction: null,
  setLastAction: (action) => set({ lastAction: action }),
}));
