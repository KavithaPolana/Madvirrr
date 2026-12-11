import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { useCartStore } from '../store/useCartStore';
import { useUiStore } from '../store/useUiStore';
import { useCatalogStore } from '../store/useCatalogStore';
import { HeroCarousel } from '../components/catalog/HeroCarousel';
import { LookbookSection } from '../components/catalog/LookbookSection';
import { SearchCommand } from '../components/layout/SearchCommand';
import { CartDrawer } from '../components/layout/CartDrawer';
import { NotifyModal } from '../components/layout/NotifyModal';
import { CookieModal } from '../components/layout/CookieModal';
import { ShopPage } from '../pages/ShopPage';

function wrap(ui: React.ReactNode) {
  return (
    <LazyMotion features={domAnimation}>
      <MemoryRouter>{ui}</MemoryRouter>
    </LazyMotion>
  );
}

describe('Phase 2 Interactive Features', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.getState().clearCart();
    useUiStore.setState({
      isCartOpen: false,
      isSearchOpen: false,
      isMobileMenuOpen: false,
      isCookieOpen: false,
      notifyCategory: null,
    });
  });

  it('advances HeroCarousel slides on Next button click', () => {
    render(wrap(<HeroCarousel />));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sunset Elephant');
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Eastern Beast Tee');
  });

  it('switches LookbookSection hotspot and quick-adds featured tee', () => {
    render(wrap(<LookbookSection />));
    fireEvent.click(screen.getByRole('button', { name: /Inspect Storm Rider/i }));
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Storm Rider');
    fireEvent.click(screen.getByRole('button', { name: /Quick Add \(M\)/i }));
    expect(useCartStore.getState().getTotals().itemCount).toBe(1);
  });

  it('filters SearchCommand results and handles empty-state reset', () => {
    useUiStore.getState().openSearch();
    render(wrap(<SearchCommand />));

    const input = screen.getByPlaceholderText(/Search T-shirts/i);
    fireEvent.change(input, { target: { value: 'Phoenix' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);

    fireEvent.change(input, { target: { value: 'zzzzz' } });
    expect(screen.getByText(/No pieces matched/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset Search/i }));
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('renders CartDrawer with ₹999 free-shipping progress bar and FIRST20 promo', () => {
    useUiStore.getState().openCart();
    render(wrap(<CartDrawer />));

    // Empty state recovery Quick Add
    fireEvent.click(screen.getAllByRole('button', { name: /Quick Add \(M\)/i })[0]);
    expect(screen.getByText(/Unlocked Free Express Shipping/i)).toBeInTheDocument();

    const promoInput = screen.getByPlaceholderText(/PROMO CODE/i);
    fireEvent.change(promoInput, { target: { value: 'FIRST20' } });
    fireEvent.submit(promoInput.closest('form')!);
    expect(screen.getByText(/Promo FIRST20 \(20% off\)/i)).toBeInTheDocument();
  });

  it('filters ShopPage via quick-filter pills and sidebar', () => {
    render(wrap(<ShopPage />));
    expect(screen.getByText(/4 Pieces Curated/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Top Rated/i }));
    expect(screen.getByText(/2 Pieces Curated/i)).toBeInTheDocument();
  });

  it('validates NotifyModal and saves waitlist category without storing raw PII', () => {
    useUiStore.getState().openNotifyModal('HOODIES');
    render(wrap(<NotifyModal />));

    const input = screen.getByPlaceholderText(/Email or 10-digit mobile/i);
    fireEvent.change(input, { target: { value: 'bad' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'demo@example.com' } });
    fireEvent.submit(input.closest('form')!);
    expect(useCatalogStore.getState().waitlistCategories).toContain('HOODIES');
    expect(localStorage.getItem('madvira-demo-catalog')).not.toContain('demo@example.com');
  });

  it('saves CookieModal preferences to localStorage', () => {
    useUiStore.getState().openCookieModal();
    render(wrap(<CookieModal />));
    fireEvent.click(screen.getByRole('button', { name: /Save My Choices/i }));
    expect(localStorage.getItem('madvira-demo-cookies')).toContain('analytics');
  });
});
