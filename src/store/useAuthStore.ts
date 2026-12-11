import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DemoOrder, DemoUser, SavedAddress, SavedTryOnSnapshot } from '../types/user';

interface AuthStore {
  user: DemoUser | null;
  wishlistIds: string[];
  addresses: SavedAddress[];
  orders: DemoOrder[];
  savedLookbook: SavedTryOnSnapshot[];
  loginDemoUser: (name?: string, email?: string) => void;
  updateProfile: (updates: Partial<Pick<DemoUser, 'name' | 'gender'>>) => void;
  logout: () => void;
  toggleWishlist: (productId: string) => boolean;
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  saveLookbookSnapshot: (snapshot: SavedTryOnSnapshot) => void;
  removeLookbookSnapshot: (id: string) => void;
  addDemoOrder: (order: DemoOrder) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      wishlistIds: [],
      addresses: [],
      orders: [],
      savedLookbook: [],
      loginDemoUser: (name = 'Madvira Guest Demo', email = 'demo@madvira.local') =>
        set({
          user: {
            id: 'demo-user-1',
            name,
            email,
            phone: '+91 90000 00000',
            gender: 'Prefer not to say',
            isDemoAccount: true,
          },
        }),
      updateProfile: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
      logout: () => set({ user: null, addresses: [] }),
      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set((state) => ({
          wishlistIds: exists
            ? state.wishlistIds.filter((id) => id !== productId)
            : [...state.wishlistIds, productId],
        }));
        return !exists;
      },
      addAddress: (addr) =>
        set((state) => ({
          addresses: [...state.addresses, { ...addr, id: `addr-${Date.now()}` }],
        })),
      removeAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.filter((a) => a.id !== id),
        })),
      saveLookbookSnapshot: (snapshot) =>
        set((state) => ({
          savedLookbook: [snapshot, ...state.savedLookbook].slice(0, 12),
        })),
      removeLookbookSnapshot: (id) =>
        set((state) => ({
          savedLookbook: state.savedLookbook.filter((s) => s.id !== id),
        })),
      addDemoOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),
    }),
    {
      name: 'madvira-demo-auth',
      // Strictly exclude addresses, email, phone, passwords, or tokens from localStorage
      partialize: (state) => ({
        user: state.user
          ? {
              id: state.user.id,
              name: state.user.name,
              gender: state.user.gender,
              isDemoAccount: true,
            }
          : null,
        wishlistIds: state.wishlistIds,
        savedLookbook: state.savedLookbook,
      }),
    }
  )
);
