import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, PromoState } from '../types/cart';
import type { GarmentSize, Product } from '../types/product';
import { PROVISIONAL_POLICIES } from '../data/policies';

interface CartStore {
  items: CartItem[];
  promo: PromoState | null;
  addItem: (product: Product, size: GarmentSize, quantity?: number) => void;
  updateQuantity: (productId: string, size: GarmentSize, quantity: number) => void;
  removeItem: (productId: string, size: GarmentSize) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromo: () => void;
  clearCart: () => void;
  getTotals: () => {
    itemCount: number;
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    remainingForFreeShipping: number;
  };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      promo: null,
      addItem: (product, size, quantity = 1) =>
        set((state) => {
          const idx = state.items.findIndex(
            (i) => i.productId === product.id && i.size === size
          );
          if (idx >= 0) {
            const next = [...state.items];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
            return { items: next };
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                categorySlug: product.categorySlug,
                name: product.name,
                size,
                quantity,
                unitPrice: product.price,
                mrp: product.mrp,
                image: product.images[0] ?? '',
              },
            ],
          };
        }),
      updateQuantity: (productId, size, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.productId === productId && i.size === size)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && i.size === size ? { ...i, quantity } : i
            ),
          };
        }),
      removeItem: (productId, size) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.size === size)
          ),
        })),
      applyPromoCode: (rawCode) => {
        const normalized = rawCode.trim().toUpperCase();
        if (normalized === 'FIRST20') {
          set({ promo: { code: 'FIRST20', discountPercent: 20 } });
          return { ok: true, message: 'Demo promo FIRST20 applied (20% off).' };
        }
        return { ok: false, message: 'Invalid demo code. Try FIRST20.' };
      },
      clearPromo: () => set({ promo: null }),
      clearCart: () => set({ items: [], promo: null }),
      getTotals: () => {
        const { items, promo } = get();
        const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
        const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
        const discount = promo ? Math.round((subtotal * promo.discountPercent) / 100) : 0;
        const afterDiscount = Math.max(0, subtotal - discount);
        const threshold = PROVISIONAL_POLICIES.freeShippingThresholdInr;
        const shipping =
          afterDiscount === 0 || afterDiscount >= threshold
            ? 0
            : PROVISIONAL_POLICIES.flatShippingFeeInr;
        const remainingForFreeShipping = Math.max(0, threshold - afterDiscount);
        return {
          itemCount,
          subtotal,
          discount,
          shipping,
          total: afterDiscount + shipping,
          remainingForFreeShipping,
        };
      },
    }),
    { name: 'madvira-demo-cart' }
  )
);
