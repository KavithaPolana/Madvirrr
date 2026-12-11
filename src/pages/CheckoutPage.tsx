import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
import { EmptyState } from '../components/ui/EmptyState';

interface AddressForm {
  fullName: string;
  email: string;
  phone: string;
  pincode: string;
  doorNo: string;
  street: string;
  landmark: string;
  city: string;
  district: string;
  state: string;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const orders = useAuthStore((s) => s.orders);
  const addDemoOrder = useAuthStore((s) => s.addDemoOrder);

  const items = useCartStore((s) => s.items);
  const promo = useCartStore((s) => s.promo);
  const applyPromoCode = useCartStore((s) => s.applyPromoCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const totals = useCartStore((s) => s.getTotals)();
  const pushToast = useUiStore((s) => s.pushToast);

  const [form, setForm] = useState<AddressForm>({
    fullName: user?.name ?? '',
    email: '',
    phone: '',
    pincode: '',
    doorNo: '',
    street: '',
    landmark: '',
    city: '',
    district: '',
    state: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'upi_card' | 'netbanking'>('upi_card');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [showPromoBox, setShowPromoBox] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof AddressForm, boolean>>>({});
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const unlockBodyScroll = () => {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  };

  useEffect(() => {
    if (user && orders.length === 0 && !promo && items.length > 0) {
      applyPromoCode('FIRST20');
    }
  }, [user, orders.length, promo, items.length, applyPromoCode]);

  useEffect(() => {
    return () => unlockBodyScroll();
  }, []);

  if (items.length === 0) {
    return (
      <div className="bg-[var(--paper)] text-[var(--ink)] min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-5 py-16 space-y-6">
          <h1 className="font-display text-4xl uppercase tracking-[0.02em]">CHECKOUT</h1>
          <EmptyState
            title="Your Cart is Empty"
            description="Add a MADVIRA T-shirt before proceeding to the guest-friendly demo checkout."
            actionLabel="Explore Collection"
            actionTo="/shop"
          />
        </div>
      </div>
    );
  }

  const fieldInvalid = (key: keyof AddressForm): boolean => {
    if (!submitted && !touched[key]) return false;
    if (key === 'fullName') return !form.fullName.trim();
    if (key === 'email') return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (key === 'phone') return !/^\d{10}$/.test(form.phone.trim());
    if (key === 'pincode') return !/^[1-9]\d{5}$/.test(form.pincode.trim());
    if (key === 'doorNo') return !form.doorNo.trim();
    if (key === 'street') return !form.street.trim();
    if (key === 'city') return !form.city.trim();
    if (key === 'district') return !form.district.trim();
    if (key === 'state') return !form.state.trim();
    return false;
  };

  const getMissingFields = (): Array<{ id: string; label: string }> => {
    const missing: Array<{ id: string; label: string }> = [];
    if (!form.fullName.trim()) missing.push({ id: 'co-fullName', label: 'Full Name' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      missing.push({ id: 'co-email', label: 'Valid Email' });
    if (!/^\d{10}$/.test(form.phone.trim()))
      missing.push({ id: 'co-phone', label: '10-digit Phone' });
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim()))
      missing.push({ id: 'co-pincode', label: '6-digit Pincode' });
    if (!form.doorNo.trim()) missing.push({ id: 'co-doorNo', label: 'Door No. / Building' });
    if (!form.street.trim()) missing.push({ id: 'co-street', label: 'Street Name' });
    if (!form.city.trim()) missing.push({ id: 'co-city', label: 'City' });
    if (!form.district.trim()) missing.push({ id: 'co-district', label: 'District' });
    if (!form.state.trim()) missing.push({ id: 'co-state', label: 'State' });
    return missing;
  };

  const completeOrder = (orderId: string, isDemo: boolean) => {
    addDemoOrder({
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Active',
      total: totals.total,
      itemsCount: totals.itemCount,
      isDemoOrder: true,
    });
    clearCart();
    pushToast(
      isDemo ? 'Demo order placed locally! No real payment was charged.' : 'Payment successful via Razorpay!',
      'success'
    );
    navigate('/success');
  };

  const handlePlaceDemoOrder = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const missing = getMissingFields();
    if (missing.length > 0) {
      setValidationErrors(missing.map((m) => m.label));
      document.getElementById(missing[0].id)?.focus();
      return;
    }
    setValidationErrors([]);

    // Attempt live Razorpay Checkout ONLY when backend creates a valid Razorpay orderId
    const rzpGlobal = (
      window as unknown as {
        Razorpay?: new (opts: Record<string, unknown>) => {
          open: () => void;
          on: (event: string, cb: () => void) => void;
        };
      }
    ).Razorpay;
    const publicKey = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_RAZORPAY_KEY_ID;

    if (rzpGlobal && publicKey) {
      try {
        const res = await fetch('/api/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amountInr: totals.total }),
        });

        if (res.ok) {
          const data = (await res.json()) as { orderId?: string };
          if (data.orderId) {
            const rzp = new rzpGlobal({
              key: publicKey,
              amount: totals.total * 100,
              currency: 'INR',
              name: 'MADVIRA',
              description: `Order (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`,
              order_id: data.orderId,
              prefill: {
                name: form.fullName,
                email: form.email,
                contact: form.phone,
                ...(paymentMethod === 'netbanking' ? { method: 'netbanking' } : {}),
              },
              theme: { color: '#163A34' },
              modal: {
                ondismiss: () => {
                  unlockBodyScroll();
                  pushToast('Payment cancelled. You can retry anytime.', 'info');
                },
              },
              handler: (response: { razorpay_payment_id?: string }) => {
                unlockBodyScroll();
                completeOrder(
                  response.razorpay_payment_id || `RZP-${Date.now().toString().slice(-6)}`,
                  false
                );
              },
            });
            rzp.on?.('payment.failed', () => {
              unlockBodyScroll();
              pushToast('Razorpay test payment failed. Please try again.', 'error');
            });
            rzp.open();
            return;
          }
        }
      } catch {
        unlockBodyScroll();
        // Fall through cleanly to simulated demo when server order creation is unavailable
      }
    }

    unlockBodyScroll();
    completeOrder(`DEMO-${Date.now().toString().slice(-6)}`, true);
  };

  const inputClass = (invalid: boolean) =>
    `w-full h-11 px-3 rounded-[2px] bg-white text-[#0F0F0F] text-sm border transition-colors focus:outline-none ${
      invalid ? 'border-[#E5484D]' : 'border-[#0F0F0F]/20 focus:border-[#0F0F0F]'
    }`;

  return (
    <div className="bg-[var(--paper)] text-[var(--ink)] min-h-screen pb-16">
      <div className="max-w-[1160px] mx-auto px-5 md:px-10 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F0F0F]/15 pb-5">
          <div>
            <h1 className="font-display text-4xl md:text-5xl uppercase tracking-[0.02em] leading-none">
              CHECKOUT
            </h1>
            <p className="text-xs text-[#0F0F0F]/70 mt-1">
              Simulated Demo Flow · No real payment or shipping occurs
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-md bg-[#163A34] text-[#F6F3EC] text-[11px] font-semibold uppercase tracking-[0.14em]">
            Guest Checkout Active
          </span>
        </div>

        <form onSubmit={handlePlaceDemoOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 3 Numbered Sections */}
          <div className="lg:col-span-7 space-y-8">
            {validationErrors.length > 0 && (
              <div
                role="alert"
                className="border border-[#E5484D] bg-[#E5484D]/10 rounded-[2px] p-4 text-xs text-[#0F0F0F]"
              >
                <p className="font-semibold uppercase tracking-wider text-[#E5484D]">
                  Please complete:
                </p>
                <p className="mt-1">{validationErrors.join(', ')}</p>
              </div>
            )}

            {/* 01 Contact */}
            <section className="bg-white border border-[#0F0F0F]/15 rounded-[2px] p-6 space-y-4">
              <h2 className="font-display text-2xl uppercase tracking-[0.02em]">
                01 · CONTACT
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="co-fullName" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Full Name *
                  </label>
                  <input
                    id="co-fullName"
                    type="text"
                    value={form.fullName}
                    onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className={inputClass(fieldInvalid('fullName'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    value={form.email}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={inputClass(fieldInvalid('email'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Primary Phone *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                    onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                    className={inputClass(fieldInvalid('phone'))}
                  />
                </div>
              </div>
            </section>

            {/* 02 Delivery Address */}
            <section className="bg-white border border-[#0F0F0F]/15 rounded-[2px] p-6 space-y-4">
              <h2 className="font-display text-2xl uppercase tracking-[0.02em]">
                02 · DELIVERY ADDRESS
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-pincode" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Pincode *
                  </label>
                  <input
                    id="co-pincode"
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onBlur={() => setTouched((t) => ({ ...t, pincode: true }))}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                    className={inputClass(fieldInvalid('pincode'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-doorNo" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Door No. / Building *
                  </label>
                  <input
                    id="co-doorNo"
                    type="text"
                    value={form.doorNo}
                    onBlur={() => setTouched((t) => ({ ...t, doorNo: true }))}
                    onChange={(e) => setForm({ ...form, doorNo: e.target.value })}
                    className={inputClass(fieldInvalid('doorNo'))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-street" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Street Name *
                  </label>
                  <input
                    id="co-street"
                    type="text"
                    value={form.street}
                    onBlur={() => setTouched((t) => ({ ...t, street: true }))}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className={inputClass(fieldInvalid('street'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    City *
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    value={form.city}
                    onBlur={() => setTouched((t) => ({ ...t, city: true }))}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className={inputClass(fieldInvalid('city'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-district" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    District *
                  </label>
                  <input
                    id="co-district"
                    type="text"
                    value={form.district}
                    onBlur={() => setTouched((t) => ({ ...t, district: true }))}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className={inputClass(fieldInvalid('district'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-state" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    State *
                  </label>
                  <input
                    id="co-state"
                    type="text"
                    value={form.state}
                    onBlur={() => setTouched((t) => ({ ...t, state: true }))}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className={inputClass(fieldInvalid('state'))}
                  />
                </div>
                <div>
                  <label htmlFor="co-landmark" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    id="co-landmark"
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    className={inputClass(false)}
                  />
                </div>
              </div>
            </section>

            {/* 03 Payment */}
            <section className="bg-white border border-[#0F0F0F]/15 rounded-[2px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">
                  03 · PAYMENT
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F0F0F]/70">
                  Razorpay Demo
                </span>
              </div>

              <div className="space-y-2.5">
                <label className="flex items-center gap-3 border border-[#0F0F0F]/20 rounded-[2px] p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'upi_card'}
                    onChange={() => setPaymentMethod('upi_card')}
                    className="accent-[#0F0F0F]"
                  />
                  <div>
                    <p className="text-sm font-semibold">UPI / Credit &amp; Debit Cards / Wallets</p>
                    <p className="text-xs text-[#0F0F0F]/65">Instant prepaid confirmation (simulated)</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 border border-[#163A34]/20 rounded-[2px] p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'netbanking'}
                    onChange={() => setPaymentMethod('netbanking')}
                    className="accent-[#163A34]"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">NetBanking (All Major Indian Banks)</p>
                    <p className="text-xs text-[#4E5B56]">Select your bank below for instant prepaid checkout</p>
                  </div>
                </label>

                {paymentMethod === 'netbanking' && (
                  <div className="pl-7 pt-1">
                    <label htmlFor="co-bank" className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Select Bank
                    </label>
                    <select
                      id="co-bank"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full h-10 px-3 rounded-[2px] bg-[#F6F3EC] border border-[#163A34]/25 text-sm text-[#163A34]"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}
              </div>

              <p className="text-xs font-medium text-[#163A34] bg-[#F6F3EC] border border-[#163A34]/15 rounded-lg px-3 py-2">
                Prepaid orders only. Cash on Delivery is not available.
              </p>
            </section>
          </div>

          {/* Right: Sticky Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#163A34]/15 rounded-2xl p-6 space-y-5 shadow-sm">
            <h2 className="font-display text-2xl text-[#163A34]">
              Order Summary ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
            </h2>

            <ul className="divide-y divide-[#163A34]/10 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={item.image} alt={item.name} className="h-14 w-11 object-cover rounded-lg" />
                    <div className="min-w-0">
                      <p className="font-semibold truncate text-[#163A34]">{item.name}</p>
                      <p className="text-xs text-[#4E5B56]">
                        Size {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold shrink-0 text-[#163A34]">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>

            {/* Offer + Have a code? */}
            <div className="border-t border-[#163A34]/10 pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2 bg-[#EDE7DB] border border-[#C25E44]/40 rounded-xl p-3 text-xs text-[#163A34]">
                <span>
                  {promo?.code === 'FIRST20'
                    ? 'FIRST20 (20% off) applied!'
                    : 'First order? Use FIRST20 for 20% off'}
                </span>
                {promo?.code !== 'FIRST20' && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = applyPromoCode('FIRST20');
                      pushToast(res.message, res.ok ? 'success' : 'error');
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#163A34] text-[#F6F3EC] font-semibold uppercase tracking-wider shrink-0"
                  >
                    Apply 20%
                  </button>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowPromoBox((prev) => !prev)}
                  className="text-xs font-semibold underline underline-offset-4 text-[#4E5B56] hover:text-[#163A34]"
                >
                  Have a code?
                </button>
                {showPromoBox && (
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="flex-1 h-10 px-3 rounded-lg border border-[#163A34]/20 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = applyPromoCode(couponInput);
                        pushToast(res.message, res.ok ? 'success' : 'error');
                      }}
                      className="h-10 px-4 rounded-lg bg-[#163A34] text-[#F6F3EC] text-xs font-semibold uppercase"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-[#163A34]/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#4E5B56]">
                <span>Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</span>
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
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-[#163A34]/15 text-[#163A34]">
                <span>Total</span>
                <span>₹{totals.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#C25E44] hover:bg-[#AD4F37] text-[#F6F3EC] text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" />
              <span>Pay Now · ₹{totals.total.toLocaleString('en-IN')}</span>
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#4E5B56]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C25E44]" /> 256-bit Encrypted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-[#C25E44]" /> 7-Day Exchange
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
