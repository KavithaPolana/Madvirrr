import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CatalogStore {
  recentlyViewedIds: string[];
  waitlistCategories: string[];
  newsletterSubscribed: boolean;
  recordView: (productId: string) => void;
  joinWaitlist: (categoryName: string) => void;
  subscribeNewsletter: () => void;
}

export const useCatalogStore = create<CatalogStore>()(
  persist(
    (set) => ({
      recentlyViewedIds: [],
      waitlistCategories: [],
      newsletterSubscribed: false,
      recordView: (productId) =>
        set((state) => ({
          recentlyViewedIds: [
            productId,
            ...state.recentlyViewedIds.filter((id) => id !== productId),
          ].slice(0, 6),
        })),
      joinWaitlist: (categoryName) =>
        set((state) => ({
          waitlistCategories: state.waitlistCategories.includes(categoryName)
            ? state.waitlistCategories
            : [...state.waitlistCategories, categoryName],
        })),
      subscribeNewsletter: () => set({ newsletterSubscribed: true }),
    }),
    { name: 'madvira-demo-catalog' }
  )
);
