import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { PROVISIONAL_POLICIES } from '../../data/policies';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';

export function CartDrawer() {
  const navigate = useNavigate();
  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const openAuth = useUiStore((s) => s.openAuth);
  const pushToast = useUiStore((s) => s.pushToast);
  const user = useAuthStore((s) => s.user);

  const items = useCartStore((s) => s.items);
  const promo = useCartStore((s) => s.promo);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyPromoCode = useCartStore((s) => s.applyPromoCode);
  const clearPromo = useCartStore((s) => s.clearPromo);
  const totals = useCartStore((s) => s.getTotals)();

  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState('');

  const threshold = PROVISIONAL_POLICIES.freeShippingThresholdInr;
  const progressPct = Math.min(100, Math.round(((totals.subtotal - totals.discount) / threshold) * 100));

  const handlePromo = (e: FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg(res.message);
    if (res.ok) {
      setPromoInput('');
      pushToast(res.message, 'success');
    }
  };

  return (
    <Drawer open={isCartOpen} onClose={closeCart} title={`Your Bag (${totals.itemCount})`} side="right">
      <div className="flex flex-col h-full justify-between gap-6">
        <div className="space-y-5">
          <div className="border border-[var(--line)] bg-[var(--surface)] rounded-[18px] p-3.5 space-y-2">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[#163A34]">
              {totals.remainingForFreeShipping === 0 && totals.itemCount > 0
                ? 'Unlocked Free Express Shipping'
                : `Add ₹${totals.remainingForFreeShipping.toLocaleString('en-IN')} more for Free Shipping`}
            </p>
            <div className="h-2 w-full bg-[#EDE7DB] overflow-hidden rounded-full">
              <div
                className="h-full bg-[#C25E44] transition-all duration-300"
                style={{ width: `${totals.itemCount === 0 ? 0 : progressPct}%` }}
              />
            </div>
          </div>

          {items.length === 0 ? (
            <div className="space-y-5 py-2">
              <div className="text-center space-y-1.5">
                <p className="font-display text-2xl text-[var(--ink)]">Your bag is empty</p>
                <p className="text-[14px] text-[var(--muted)]">
                  Start with our 4-piece heavyweight drop:
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {PRODUCTS.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="border border-[var(--line)] bg-[var(--surface)] rounded-[18px] p-2.5 space-y-2"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="aspect-[4/5] w-full object-cover rounded-[12px]"
                    />
                    <p className="text-[12px] font-semibold truncate text-[var(--ink)]">
                      {p.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        addItem(p, 'M', 1);
                        pushToast(`Added ${p.name} (M) to bag.`, 'success');
                      }}
                      className="w-full h-9 rounded-lg bg-[#163A34] hover:bg-[#C25E44] text-[#F6F3EC] text-[11px] font-semibold uppercase tracking-wider transition-colors"
                    >
                      Quick Add (M)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="py-4 flex gap-3">
                  <Link
                    to={`/product/${item.categorySlug}/${item.slug}`}
                    onClick={closeCart}
                    className="h-24 w-20 bg-[var(--surface)] shrink-0 overflow-hidden rounded-[12px]"
                  >
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${item.categorySlug}/${item.slug}`}
                          onClick={closeCart}
                          className="text-[15px] font-semibold text-[#163A34] hover:text-[#C25E44]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[12px] text-[var(--muted)] mt-0.5">Size: {item.size}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size)}
                        aria-label={`Remove ${item.name} size ${item.size}`}
                        className="h-8 w-8 inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--red)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[var(--line)] rounded-full">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="h-8 w-8 inline-flex items-center justify-center"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="h-8 w-8 inline-flex items-center justify-center"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-[#163A34]">
                        ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[var(--line)] pt-4 space-y-4">
            <form onSubmit={handlePromo} className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="PROMO CODE (FIRST20)"
                  aria-label="Promo code"
                  className="flex-1 h-10 px-4 rounded-lg bg-[#F6F3EC] border border-[#163A34]/20 text-xs text-[#163A34]"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Apply
                </Button>
              </div>
              {promo && (
                <div className="flex items-center justify-between text-[12px] text-[#163A34] font-semibold">
                  <span>Promo {promo.code} ({promo.discountPercent}% off)</span>
                  <button type="button" onClick={clearPromo} className="underline text-[#4E5B56]">
                    Remove
                  </button>
                </div>
              )}
              {promoMsg && !promo && <p className="text-[11px] text-[#B93829]">{promoMsg}</p>}
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4E5B56]">
                <span>Subtotal ({totals.itemCount} items)</span>
                <span>₹{totals.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#163A34] font-medium">
                  <span>Discount ({promo?.code})</span>
                  <span>-₹{totals.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4E5B56]">
                <span>Shipping</span>
                <span>{totals.shipping === 0 ? 'Free' : `₹${totals.shipping}`}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#163A34] pt-2 border-t border-[#163A34]/15">
                <span>Total</span>
                <span>₹{totals.total.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[12px] text-[#4E5B56]">
                Prepaid orders only · Cash on Delivery is not available.
              </p>
            </div>

            <Button
              className="w-full rounded-lg"
              onClick={() => {
                closeCart();
                if (!user) {
                  pushToast('Please sign in to place your order and track it in My Orders.', 'info');
                  openAuth();
                  return;
                }
                navigate('/checkout');
              }}
            >
              Checkout · ₹{totals.total.toLocaleString('en-IN')}
            </Button>
          </div>
        )}
      </div>
    </Drawer>
  );
}
