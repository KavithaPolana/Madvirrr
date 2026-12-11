import { create } from 'zustand';

export interface ToastItem {
  id: string;
  message: string;
  variant?: 'info' | 'success' | 'error';
}

interface UiStore {
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isAuthOpen: boolean;
  isMobileMenuOpen: boolean;
  isCookieOpen: boolean;
  isStylistOpen: boolean;
  vtonProductId: string | null;
  notifyCategory: string | null;
  toasts: ToastItem[];
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openAuth: () => void;
  closeAuth: () => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  openCookieModal: () => void;
  closeCookieModal: () => void;
  openStylist: () => void;
  closeStylist: () => void;
  openVton: (productId: string) => void;
  closeVton: () => void;
  openNotifyModal: (categoryName: string) => void;
  closeNotifyModal: () => void;
  pushToast: (message: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isCartOpen: false,
  isSearchOpen: false,
  isAuthOpen: false,
  isMobileMenuOpen: false,
  isCookieOpen: false,
  isStylistOpen: false,
  vtonProductId: null,
  notifyCategory: null,
  toasts: [],
  openCart: () => set({ isCartOpen: true, isMobileMenuOpen: false }),
  closeCart: () => set({ isCartOpen: false }),
  openSearch: () => set({ isSearchOpen: true, isMobileMenuOpen: false }),
  closeSearch: () => set({ isSearchOpen: false }),
  openAuth: () => set({ isAuthOpen: true, isMobileMenuOpen: false }),
  closeAuth: () => set({ isAuthOpen: false }),
  openMobileMenu: () => set({ isMobileMenuOpen: true }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  openCookieModal: () => set({ isCookieOpen: true }),
  closeCookieModal: () => set({ isCookieOpen: false }),
  openStylist: () => set({ isStylistOpen: true, isMobileMenuOpen: false }),
  closeStylist: () => set({ isStylistOpen: false }),
  openVton: (productId) => set({ vtonProductId: productId, isStylistOpen: false }),
  closeVton: () => set({ vtonProductId: null }),
  openNotifyModal: (categoryName) => set({ notifyCategory: categoryName }),
  closeNotifyModal: () => set({ notifyCategory: null }),
  pushToast: (message, variant = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { id, message, variant }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3200);
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
