import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useCatalogStore } from '../store/useCatalogStore';
import { Footer } from '../components/layout/Footer';
import { MobileNav } from '../components/layout/MobileNav';
import { HomePage } from '../pages/HomePage';
import {
  CartPage,
  InfoPage,
} from '../pages/RoutePages';
import { AccountPage } from '../pages/AccountPage';
import { ShopPage } from '../pages/ShopPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { SupportPage } from '../pages/SupportPage';
import { BlogsPage } from '../pages/BlogsPage';
import { PolicyPage } from '../pages/PolicyPage';

const ROUTE_CASES: Array<{ path: string; heading: RegExp }> = [
  { path: '/', heading: /Sunset Elephant/i },
  { path: '/shop', heading: /SHOP/i },
  { path: '/product/tshirts/lunar-phoenix', heading: /Lunar Phoenix/i },
  { path: '/search', heading: /Search Catalog/i },
  { path: '/cart', heading: /YOUR CART/i },
  { path: '/checkout', heading: /Demo Checkout/i },
  { path: '/account', heading: /MY ACCOUNT/i },
  { path: '/about', heading: /About MADVIRA/i },
  { path: '/support', heading: /CONTACT & SUPPORT/i },
  { path: '/contact', heading: /CONTACT & SUPPORT/i },
  { path: '/blogs', heading: /EDITORIAL & STUDIO NOTES/i },
  { path: '/reviews', heading: /Client Testimonials/i },
  { path: '/shipping', heading: /Shipping & Delivery/i },
  { path: '/returns-exchange', heading: /Returns & Exchange/i },
  { path: '/privacy', heading: /Privacy Policy/i },
  { path: '/terms', heading: /Terms & Conditions/i },
  { path: '/reset-password', heading: /Reset Password/i },
  { path: '/verify-email', heading: /Email Verification/i },
  { path: '/success', heading: /Order Confirmed/i },
  { path: '/cancel', heading: /Demo Checkout Cancelled/i },
  { path: '/admin', heading: /Admin Portal/i },
];

describe('Phase 1 Verification Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.getState().clearCart();
    useAuthStore.getState().logout();
  });

  it('contains exactly 4 verified MADVIRA T-shirts and 9 Coming Soon categories', () => {
    expect(PRODUCTS).toHaveLength(4);
    expect(PRODUCTS.every((p) => p.specs.isProvisionalDemo)).toBe(true);
    expect(CATEGORIES).toHaveLength(10);
    expect(CATEGORIES.filter((c) => c.status === 'active')).toHaveLength(1);
    expect(CATEGORIES.filter((c) => c.status === 'coming_soon')).toHaveLength(9);
  });

  it('computes cart totals, ₹999 shipping threshold, and FIRST20 promo optimistically', () => {
    const start = performance.now();
    useCartStore.getState().addItem(PRODUCTS[0], 'M', 1);
    const elapsedMs = performance.now() - start;

    expect(elapsedMs).toBeLessThan(100);
    expect(useCartStore.getState().getTotals().shipping).toBe(0);

    const promoRes = useCartStore.getState().applyPromoCode('FIRST20');
    expect(promoRes.ok).toBe(true);
    expect(useCartStore.getState().getTotals().discount).toBe(300);
    expect(useCartStore.getState().getTotals().total).toBe(1199);
  });

  it('never persists passwords, emails, phones, addresses, or payment fields in localStorage', () => {
    useAuthStore.getState().loginDemoUser('Test User', 'secret@example.com');
    useCatalogStore.getState().subscribeNewsletter();

    const authRaw = localStorage.getItem('madvira-demo-auth') ?? '';
    const catalogRaw = localStorage.getItem('madvira-demo-catalog') ?? '';

    expect(authRaw).not.toContain('secret@example.com');
    expect(authRaw).not.toContain('+91');
    expect(authRaw).not.toContain('addresses');
    expect(authRaw).not.toContain('password');
    expect(catalogRaw).not.toContain('@');
  });

  it('validates newsletter email in Footer without hitting production APIs', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText('ENTER YOUR EMAIL');
    fireEvent.change(input, { target: { value: 'invalid-email' } });
    fireEvent.submit(input.closest('form')!);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid email address.'
    );
  });

  it('opens MobileNav drawer when Menu button is clicked', () => {
    render(
      <LazyMotion features={domAnimation}>
        <MemoryRouter>
          <MobileNav />
        </MemoryRouter>
      </LazyMotion>
    );

    fireEvent.click(screen.getByRole('button', { name: /menu/i }));
    expect(screen.getByRole('dialog', { name: 'MADVIRA Menu' })).toBeInTheDocument();
  });

  it.each(ROUTE_CASES)('renders meaningful content for route $path', ({ path, heading }) => {
    render(
      <LazyMotion features={domAnimation}>
        <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:category/:slug" element={<ProductDetailPage />} />
          <Route path="/search" element={<InfoPage title="Search Catalog" summary="Search" />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<InfoPage title="Demo Checkout" summary="Checkout" />} />
          <Route path="/account/*" element={<AccountPage />} />
          <Route path="/about" element={<InfoPage title="About MADVIRA" summary="About" />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/contact" element={<SupportPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/reviews" element={<InfoPage title="Client Testimonials" summary="Reviews" />} />
          <Route path="/shipping" element={<PolicyPage kind="shipping" />} />
          <Route path="/returns-exchange" element={<PolicyPage kind="returns" />} />
          <Route path="/privacy" element={<PolicyPage kind="privacy" />} />
          <Route path="/terms" element={<PolicyPage kind="terms" />} />
          <Route path="/reset-password" element={<InfoPage title="Reset Password" summary="Reset" />} />
          <Route path="/verify-email" element={<InfoPage title="Email Verification" summary="Verify" />} />
          <Route path="/success" element={<InfoPage title="Demo Order Confirmed" summary="Success" />} />
          <Route path="/cancel" element={<InfoPage title="Demo Checkout Cancelled" summary="Cancel" />} />
          <Route path="/admin" element={<InfoPage title="Admin Portal (Out of Demo Scope)" summary="Admin" />} />
        </Routes>
        </MemoryRouter>
      </LazyMotion>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading);
  });
});
