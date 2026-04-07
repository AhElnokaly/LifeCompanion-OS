import { create } from 'zustand';

// +++ أضيف بناءً على طلبك +++
interface HealthState {
  mealLoggedTrigger: number;
  triggerMealLogged: () => void;
}

export const useHealthStore = create<HealthState>((set) => ({
  mealLoggedTrigger: 0,
  triggerMealLogged: () => set((state) => ({ mealLoggedTrigger: state.mealLoggedTrigger + 1 })),
}));
