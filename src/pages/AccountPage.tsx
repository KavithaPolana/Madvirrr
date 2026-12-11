import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import type { DemoUser } from '../types/user';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useUiStore } from '../store/useUiStore';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { StyleAssistant } from '../components/account/StyleAssistant';

const ACCOUNT_TABS = [
  { path: '/account', label: 'Overview' },
  { path: '/account/profile', label: 'Profile' },
  { path: '/account/orders', label: 'Orders' },
  { path: '/account/returns', label: 'Returns' },
  { path: '/account/addresses', label: 'Addresses' },
  { path: '/account/wishlist', label: 'Wishlist' },
  { path: '/account/lookbook', label: 'Lookbook' },
  { path: '/account/style-assistant', label: 'Style Assistant' },
  { path: '/account/settings', label: 'Settings' },
] as const;

export function AccountPage() {
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const wishlistIds = useAuthStore((s) => s.wishlistIds);
  const orders = useAuthStore((s) => s.orders);
  const addresses = useAuthStore((s) => s.addresses);
  const savedLookbook = useAuthStore((s) => s.savedLookbook);

  const loginDemoUser = useAuthStore((s) => s.loginDemoUser);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logout = useAuthStore((s) => s.logout);
  const toggleWishlist = useAuthStore((s) => s.toggleWishlist);
  const addAddress = useAuthStore((s) => s.addAddress);
  const removeAddress = useAuthStore((s) => s.removeAddress);
  const removeLookbookSnapshot = useAuthStore((s) => s.removeLookbookSnapshot);

  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useUiStore((s) => s.pushToast);

  const [orderFilter, setOrderFilter] = useState<'ALL' | 'Active' | 'Delivered' | 'Cancelled'>('ALL');
  const [profileName, setProfileName] = useState(user?.name ?? 'Madvira Demo Shopper');
  const [profileGender, setProfileGender] = useState<DemoUser['gender']>(
    user?.gender ?? 'Prefer not to say'
  );
  const [addrLabel, setAddrLabel] = useState({ fullName: '', city: '', pincode: '', street: '' });

  if (!user) {
    return (
      <div className="bg-[#F6F3EC] text-[#163A34] min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-5 py-16 space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl">MY ACCOUNT</h1>
          <EmptyState
            title="Sign In to Your MADVIRA Account"
            description="Access your Profile, Orders, Returns, Saved Addresses, Wishlist, Virtual Lookbook, and AI Style Assistant."
            actionLabel="Sign In / Create Account"
            onAction={() => {
              loginDemoUser('Madvira Member', 'member@madvira.local');
              pushToast('Signed into your MADVIRA account.', 'success');
            }}
          />
        </div>
      </div>
    );
  }

  const normalizedPath = pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const wishlistedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));
  const filteredOrders =
    orderFilter === 'ALL' ? orders : orders.filter((o) => o.status === orderFilter);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ name: profileName.trim() || 'Madvira Demo Shopper', gender: profileGender });
    pushToast('Demo profile updated (local only).', 'success');
  };

  const handleAddDemoAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!addrLabel.fullName.trim() || !addrLabel.city.trim() || !/^[1-9]\d{5}$/.test(addrLabel.pincode)) {
      pushToast('Enter name, city, and valid 6-digit pincode.', 'error');
      return;
    }
    addAddress({
      fullName: addrLabel.fullName.trim(),
      phone: '0000000000',
      pincode: addrLabel.pincode,
      doorNo: 'Demo Unit',
      street: addrLabel.street.trim() || 'Demo Street',
      city: addrLabel.city.trim(),
      district: addrLabel.city.trim(),
      state: 'Telangana',
      country: 'India',
    });
    setAddrLabel({ fullName: '', city: '', pincode: '', street: '' });
    pushToast('Demo address added (session only).', 'success');
  };

  return (
    <div className="bg-[#F6F3EC] text-[#163A34] min-h-[75vh]">
      <div className="max-w-[1160px] mx-auto px-5 md:px-10 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#163A34]/15 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C25E44]">
              MADVIRA Member
            </p>
            <h1 className="font-display text-3xl sm:text-4xl leading-none mt-1 text-[#163A34]">
              {user.name}
            </h1>
          </div>
          <Button variant="secondary" size="sm" onClick={logout}>
            Sign Out
          </Button>
        </div>

        {/* Mobile Horizontal Tabs */}
        <nav aria-label="Mobile account sections" className="lg:hidden flex gap-2 overflow-x-auto pb-2">
          {ACCOUNT_TABS.map((tab) => {
            const active = normalizedPath === tab.path;
            return (
              <Link
                key={tab.path}
                to={tab.path}
                className={`px-3.5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-wider shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#163A34] text-[#F6F3EC] border-[#163A34]'
                    : 'bg-white text-[#163A34] border-[#163A34]/15'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Rail */}
          <aside className="hidden lg:block lg:col-span-3 border border-[var(--border)] bg-[var(--surface)] rounded-[2px] p-3">
            <nav aria-label="Account sections" className="space-y-1">
              {ACCOUNT_TABS.map((tab) => {
                const active = normalizedPath === tab.path;
                return (
                  <Link
                    key={tab.path}
                    to={tab.path}
                    className={`block px-3.5 py-2.5 rounded-[2px] text-xs font-semibold uppercase tracking-wider transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[#0F0F0F]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Centered Content Panel (no repeated menu list) */}
          <main className="lg:col-span-9 border border-[var(--border)] bg-[var(--surface)] rounded-[2px] p-6 space-y-6">
            {normalizedPath === '/account' && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Overview</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Orders</p>
                    <p className="font-display text-3xl mt-1">{orders.length}</p>
                  </div>
                  <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Wishlist</p>
                    <p className="font-display text-3xl mt-1">{wishlistIds.length}</p>
                  </div>
                  <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Addresses</p>
                    <p className="font-display text-3xl mt-1">{addresses.length}</p>
                  </div>
                  <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Lookbook</p>
                    <p className="font-display text-3xl mt-1">{savedLookbook.length}</p>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  Use the section navigation to manage your demo orders, saved addresses, wishlist,
                  Virtual Trial Lookbook, or AI Style Assistant.
                </p>
              </div>
            )}

            {normalizedPath === '/account/profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Profile</h2>
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-semibold uppercase mb-1">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full h-11 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-gender" className="block text-xs font-semibold uppercase mb-1">
                    Style Fit Preference
                  </label>
                  <select
                    id="prof-gender"
                    value={profileGender}
                    onChange={(e) => setProfileGender(e.target.value as DemoUser['gender'])}
                    className="w-full h-11 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text)]"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Unisex">Unisex</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
                <Button type="submit" size="sm">
                  Save Profile
                </Button>
              </form>
            )}

            {normalizedPath === '/account/orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Orders</h2>
                  <div className="flex gap-1.5">
                    {(['ALL', 'Active', 'Delivered', 'Cancelled'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setOrderFilter(status)}
                        className={`px-3 py-1.5 rounded-[2px] text-[11px] font-semibold uppercase border ${
                          orderFilter === status
                            ? 'bg-[var(--accent)] text-[#0F0F0F] border-[var(--accent)]'
                            : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                {filteredOrders.length === 0 ? (
                  <EmptyState
                    title="No demo orders yet"
                    description="Place a simulated order from Checkout to see it listed here."
                    actionLabel="Shop Drops"
                    actionTo="/shop"
                  />
                ) : (
                  <ul className="space-y-3">
                    {filteredOrders.map((order) => (
                      <li
                        key={order.id}
                        className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-4 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-sm">{order.id}</p>
                          <p className="text-[var(--text-muted)]">
                            {order.itemsCount} item(s) · {order.status}
                          </p>
                        </div>
                        <p className="font-semibold text-sm text-[var(--accent)]">
                          Rs. {order.total.toLocaleString('en-IN')}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {normalizedPath === '/account/returns' && (
              <div className="space-y-3">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Returns &amp; Exchanges</h2>
                <p className="text-sm text-[var(--text-muted)]">
                  Provisional 7-day exchange window applies to unworn, unwashed items with tags intact.
                </p>
              </div>
            )}

            {normalizedPath === '/account/addresses' && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Addresses (Session Only)</h2>
                <form onSubmit={handleAddDemoAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                  <input
                    id="addr-fullName"
                    type="text"
                    placeholder="Full Name"
                    value={addrLabel.fullName}
                    onChange={(e) => setAddrLabel({ ...addrLabel, fullName: e.target.value })}
                    className="h-10 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-xs"
                  />
                  <input
                    id="addr-pincode"
                    type="text"
                    maxLength={6}
                    placeholder="6-Digit Pincode"
                    value={addrLabel.pincode}
                    onChange={(e) =>
                      setAddrLabel({ ...addrLabel, pincode: e.target.value.replace(/\D/g, '') })
                    }
                    className="h-10 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-xs"
                  />
                  <input
                    id="addr-city"
                    type="text"
                    placeholder="City"
                    value={addrLabel.city}
                    onChange={(e) => setAddrLabel({ ...addrLabel, city: e.target.value })}
                    className="h-10 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-xs"
                  />
                  <input
                    id="addr-street"
                    type="text"
                    placeholder="Street / Area"
                    value={addrLabel.street}
                    onChange={(e) => setAddrLabel({ ...addrLabel, street: e.target.value })}
                    className="h-10 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-xs"
                  />
                  <div className="sm:col-span-2">
                    <Button type="submit" size="sm">
                      Add Session Address
                    </Button>
                  </div>
                </form>

                {addresses.length > 0 && (
                  <ul className="space-y-2">
                    {addresses.map((addr) => (
                      <li
                        key={addr.id}
                        className="flex items-center justify-between bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-3 text-xs"
                      >
                        <div>
                          <p className="text-[var(--text-muted)]">
                            {addr.fullName} — {addr.street}, {addr.city} ({addr.pincode})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAddress(addr.id)}
                          aria-label="Remove address"
                          className="text-[var(--text-muted)] hover:text-[var(--error)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {normalizedPath === '/account/wishlist' && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Wishlist</h2>
                {wishlistedProducts.length === 0 ? (
                  <EmptyState
                    title="Your wishlist is empty"
                    description="Tap the heart icon on any MADVIRA tee to save it here."
                    actionLabel="Browse Shop"
                    actionTo="/shop"
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex gap-3 bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-3"
                      >
                        <img src={p.images[0]} alt={p.name} className="h-24 w-20 object-cover rounded-[2px]" />
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-sm font-semibold">{p.name}</p>
                            <p className="text-xs text-[var(--accent)]">
                              Rs. {p.price.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                addItem(p, 'M', 1);
                                pushToast(`Added ${p.name} (M) to bag.`, 'success');
                              }}
                            >
                              Add (M)
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => toggleWishlist(p.id)}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {normalizedPath === '/account/lookbook' && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Saved Lookbook</h2>
                {savedLookbook.length === 0 ? (
                  <EmptyState
                    title="No saved try-on looks yet"
                    description="Open the Virtual Trial Room on any product page and opt-in to save a look."
                    actionLabel="Explore Drops"
                    actionTo="/shop"
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {savedLookbook.map((snap) => (
                      <div
                        key={snap.id}
                        className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-3 space-y-2"
                      >
                        <img src={snap.previewDataUrl} alt={snap.productName} className="aspect-[3/4] w-full object-cover rounded-[2px]" />
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold">{snap.productName}</span>
                          <button
                            type="button"
                            onClick={() => removeLookbookSnapshot(snap.id)}
                            className="text-[var(--error)] hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {normalizedPath === '/account/style-assistant' && <StyleAssistant />}

            {normalizedPath === '/account/settings' && (
              <div className="space-y-3">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em]">Settings</h2>
                <p className="text-sm text-[var(--text-muted)]">
                  All demo profile, address, and order records stay strictly in your local browser
                  session and never touch live production servers.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
