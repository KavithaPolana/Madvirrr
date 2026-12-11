import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, MessageSquareText, Search, ShoppingBag, Sparkles, User } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'Collections' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const itemCount = useCartStore((s) => s.getTotals().itemCount);
  const wishlistCount = useAuthStore((s) => s.wishlistIds.length);
  const user = useAuthStore((s) => s.user);
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);
  const openAuth = useUiStore((s) => s.openAuth);
  const openVton = useUiStore((s) => s.openVton);
  const openStylist = useUiStore((s) => s.openStylist);
  const openMobileMenu = useUiStore((s) => s.openMobileMenu);

  const pushToast = useUiStore((s) => s.pushToast);

  if (pathname === '/checkout') {
    return (
      <header className="w-full border-b border-[var(--line)] bg-[var(--bg)] py-3.5">
        <div className="max-w-[1240px] mx-auto px-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="MADVIRA logo" className="h-9 w-9 rounded-full object-cover border border-[#C25E44]" />
            <span className="font-display text-xl tracking-tight text-[#163A34]">MADVIRA</span>
          </Link>
          <Link to="/shop" className="text-xs font-semibold uppercase tracking-wider text-[#4E5B56] hover:text-[#163A34]">
            Back to Shop
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[var(--line)] bg-[#F6F3EC]/95 backdrop-blur-md">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* 1. Logo First (Left) */}
        <Link to="/" aria-label="Madvira home" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.png"
            alt="Madvira logo"
            className="h-9 w-9 rounded-full object-cover border-2 border-[#C25E44]"
          />
          <span className="font-display text-lg tracking-tight text-[#163A34]">MADVIRA</span>
        </Link>

        {/* 2. Standardized Navigation Links */}
        <nav
          aria-label="Main"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#4E5B56]"
        >
          {NAV_LINKS.map((item) => {
            const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`py-1 transition-colors ${
                  active
                    ? 'text-[#163A34] font-semibold border-b-2 border-[#C25E44]'
                    : 'hover:text-[#163A34]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => openVton(PRODUCTS[0].id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C25E44] text-[#F6F3EC] text-[12px] font-semibold hover:bg-[#AD4F37] transition-colors shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Try-On</span>
          </button>
          <button
            type="button"
            onClick={openStylist}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#163A34] text-[#F6F3EC] text-[12px] font-semibold hover:bg-[#C25E44] transition-colors shadow-sm"
          >
            <MessageSquareText className="h-3.5 w-3.5 text-[#F2B5A3]" />
            <span>AI Stylist</span>
          </button>
        </nav>

        {/* 3. Clean Right Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search"
            className="h-10 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-[#163A34] hover:bg-[#EDE7DB] transition-colors"
          >
            <Search className="h-4 w-4" />
            <span className="hidden lg:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (user) {
                navigate('/account/wishlist');
              } else {
                pushToast('Sign in to view your saved Wishlist.', 'info');
                openAuth();
              }
            }}
            aria-label="Wishlist"
            className="relative h-10 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-[#163A34] hover:bg-[#EDE7DB] transition-colors"
          >
            <Heart className="h-4 w-4" />
            <span className="hidden lg:inline">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#C25E44] text-[#F6F3EC] text-[10px] font-semibold grid place-items-center">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => (user ? navigate('/account') : openAuth())}
            aria-label="Account"
            className="h-10 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-[#163A34] hover:bg-[#EDE7DB] transition-colors"
          >
            <User className="h-4 w-4" />
            <span className="hidden lg:inline">{user ? 'Account' : 'Login'}</span>
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Cart (${itemCount})`}
            className="relative h-10 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-[#163A34] hover:bg-[#EDE7DB] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden lg:inline">Cart</span>
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#163A34] text-[#F6F3EC] text-[11px] font-semibold grid place-items-center">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open menu"
            className="md:hidden h-10 w-10 rounded-lg inline-flex items-center justify-center text-[#163A34] hover:bg-[#EDE7DB]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
