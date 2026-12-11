import { Link, useLocation } from 'react-router-dom';
import { Home, Menu, ShoppingBag, Sparkles, Store, X } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { useCartStore } from '../../store/useCartStore';
import { useUiStore } from '../../store/useUiStore';

export function MobileNav() {
  const { pathname } = useLocation();
  const isOpen = useUiStore((s) => s.isMobileMenuOpen);
  const open = useUiStore((s) => s.openMobileMenu);
  const close = useUiStore((s) => s.closeMobileMenu);
  const openCart = useUiStore((s) => s.openCart);
  const openVton = useUiStore((s) => s.openVton);
  const itemCount = useCartStore((s) => s.getTotals().itemCount);

  const hideBottomBar = pathname === '/checkout';

  return (
    <>
      {!hideBottomBar && (
        <nav
          aria-label="Mobile quick navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#F6F3EC] border-t border-[#D8D0C2] shadow-lg px-4 py-1.5 flex items-center justify-around text-[11px] font-semibold text-[#163A34]"
        >
          <Link to="/" className="flex flex-col items-center gap-0.5 py-1 px-3">
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>
          <Link to="/shop" className="flex flex-col items-center gap-0.5 py-1 px-3">
            <Store className="h-4 w-4" />
            <span>Shop</span>
          </Link>
          <button
            type="button"
            onClick={open}
            aria-label="Menu"
            className="flex flex-col items-center gap-0.5 py-1 px-3"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Cart (${itemCount})`}
            className="relative flex flex-col items-center gap-0.5 py-1 px-3"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart ({itemCount})</span>
          </button>
        </nav>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="MADVIRA Menu"
          className="fixed inset-0 z-50 bg-[#F6F3EC] text-[#163A34] p-6 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <img src="/logo.png" alt="MADVIRA" className="h-12 w-12 rounded-full border border-[#C25E44]" />
            <button
              type="button"
              onClick={close}
              aria-label="Close Menu"
              className="h-11 w-11 rounded-full bg-[#EDE7DB] text-[#163A34] grid place-items-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-4 font-display text-2xl">
            <Link to="/" onClick={close}>Home</Link>
            <Link to="/shop" onClick={close}>Shop</Link>
            <Link to="/collections" onClick={close}>Collections</Link>
            <Link to="/ai-stylist" onClick={close}>AI Stylist</Link>
            <button
              type="button"
              onClick={() => {
                close();
                openVton(PRODUCTS[0].id);
              }}
              className="text-left inline-flex items-center gap-2 text-[#C25E44]"
            >
              <Sparkles className="h-5 w-5" />
              <span>AI Virtual Try-On</span>
            </button>
            <Link to="/about" onClick={close}>About</Link>
            <Link to="/contact" onClick={close}>Contact</Link>
          </nav>

          <p className="text-sm text-[#4E5B56]">© 2026 MadVira</p>
        </div>
      )}
    </>
  );
}
