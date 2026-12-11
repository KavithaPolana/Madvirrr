import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { PRODUCTS } from '../data/products';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
import { useCatalogStore } from '../store/useCatalogStore';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { AuthModal } from '../components/layout/AuthModal';

function wrap(ui: React.ReactNode, initialEntries = ['/']) {
  return (
    <LazyMotion features={domAnimation}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </LazyMotion>
  );
}

describe('Phase 3 PDP, Checkout & Demo Auth', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.getState().clearCart();
    useAuthStore.getState().logout();
    useUiStore.setState({ isAuthOpen: false });
    useCatalogStore.setState({ recentlyViewedIds: [] });
  });

  it('renders PDP with Size Chart cm/in toggle, Fit Finder, and Pincode demo check', () => {
    render(
      wrap(
        <Routes>
          <Route path="/product/:category/:slug" element={<ProductDetailPage />} />
        </Routes>,
        ['/product/tshirts/lunar-phoenix']
      )
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Lunar Phoenix');

    // Size Chart cm/in toggle
    fireEvent.click(screen.getByRole('button', { name: /Size Chart/i }));
    expect(screen.getByText(/Provisional Demo Sizing/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'CM' }));
    expect(screen.getByText(/Chest \(cm\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close Size Guide/i }));

    // Fit Finder
    fireEvent.click(screen.getByRole('button', { name: /Fit Finder/i }));
    expect(screen.getByText(/Demo Fit Guidance/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Apply Size/i }));

    // Shipping tab + Pincode simulator
    fireEvent.click(screen.getByRole('tab', { name: 'Shipping' }));
    const pinInput = screen.getByPlaceholderText(/ENTER 6-DIGIT PINCODE/i);
    fireEvent.change(pinInput, { target: { value: '500001' } });
    fireEvent.submit(pinInput.closest('form')!);
    expect(screen.getByText(/Demo Simulation: Serviceable for 500001/i)).toBeInTheDocument();
  });

  it('supports guest-first demo checkout validation and simulated order placement', () => {
    useCartStore.getState().addItem(PRODUCTS[0], 'M', 1);

    render(
      wrap(
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<h1>Order Confirmed</h1>} />
        </Routes>,
        ['/checkout']
      )
    );

    expect(screen.getByText(/Guest Checkout Active/i)).toBeInTheDocument();

    // Missing fields validation
    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Please complete:/i);

    // Fill required demo fields
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Aarav Demo' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'aarav@example.com' } });
    fireEvent.change(screen.getByLabelText(/Primary Phone/i), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText(/Pincode/i), { target: { value: '500001' } });
    fireEvent.change(screen.getByLabelText(/Door No/i), { target: { value: '12-B' } });
    fireEvent.change(screen.getByLabelText(/Street Name/i), { target: { value: 'Banjara Hills' } });
    fireEvent.change(screen.getByLabelText(/City/i), { target: { value: 'Hyderabad' } });
    fireEvent.change(screen.getByLabelText(/District/i), { target: { value: 'Hyderabad' } });
    fireEvent.change(screen.getByLabelText(/State/i), { target: { value: 'Telangana' } });

    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Order Confirmed');
    expect(useCartStore.getState().getTotals().itemCount).toBe(0);
  });

  it('handles Demo Auth login without persisting passwords or secrets in localStorage', () => {
    useUiStore.getState().openAuth();
    render(wrap(<AuthModal />));

    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'supersecret123' } });
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    expect(useAuthStore.getState().user?.isDemoAccount).toBe(true);
    const persisted = localStorage.getItem('madvira-demo-auth') ?? '';
    expect(persisted).not.toContain('supersecret123');
    expect(persisted).not.toContain('user@example.com');
  });
});
