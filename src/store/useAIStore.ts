// src/store/useAIStore.ts
// +++ أضيف بناءً على طلبك +++
import { create } from 'zustand';
import { db, AIInsight } from '../core/db';

interface AIState {
  insights: AIInsight[];
  isAssistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  fetchInsights: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
}

export const useAIStore = create<AIState>((set) => ({
  insights: [],
  isAssistantOpen: false,
  setAssistantOpen: (open) => set({ isAssistantOpen: open }),
  fetchInsights: async () => {
    const insights = await db.aiInsights.where('isRead').equals(0).toArray();
    set({ insights });
  },
  markAsRead: async (id) => {
    await db.aiInsights.update(id, { isRead: true });
    const insights = await db.aiInsights.where('isRead').equals(0).toArray();
    set({ insights });
  }
}));
