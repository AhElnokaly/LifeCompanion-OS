import { create } from 'zustand';

// +++ أضيف بناءً على طلبك +++
interface MindState {
  reflectionTrigger: number;
  triggerReflection: () => void;
}

export const useMindStore = create<MindState>((set) => ({
  reflectionTrigger: 0,
  triggerReflection: () => set((state) => ({ reflectionTrigger: state.reflectionTrigger + 1 })),
}));
