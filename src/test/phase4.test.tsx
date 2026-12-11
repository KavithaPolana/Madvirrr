import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { PRODUCTS } from '../data/products';
import { useAuthStore } from '../store/useAuthStore';
import { analyzeStylistQuery, mockStylistService } from '../services/aiStylist';
import { VirtualTrialModal } from '../components/pdp/VirtualTrialModal';
import { StyleAssistant } from '../components/account/StyleAssistant';
import { AccountPage } from '../pages/AccountPage';

function wrap(ui: React.ReactNode, initialEntries = ['/']) {
  return (
    <LazyMotion features={domAnimation}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </LazyMotion>
  );
}

describe('Phase 4 AI Virtual Trial Room, AI Stylist & Account Dashboard', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.getState().logout();
    useAuthStore.setState({ savedLookbook: [], wishlistIds: [], addresses: [] });
  });

  it('supports VirtualTrialModal product switching, Live Camera permission, and Stop Camera', async () => {
    const stopMock = vi.fn();
    const mockStream = { getTracks: () => [{ stop: stopMock }] } as unknown as MediaStream;
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(mockStream) },
    });

    render(
      wrap(
        <VirtualTrialModal
          open={true}
          onClose={() => {}}
          initialProductId={PRODUCTS[0].id}
        />
      )
    );

    // Product switching
    fireEvent.click(screen.getByRole('button', { name: /Storm Rider/i }));
    expect(screen.getByText(/Select Verified MADVIRA Tee:/i)).toHaveTextContent('Storm Rider');

    // Switch to Live Camera AR Prototype
    fireEvent.click(screen.getByRole('tab', { name: /Live Camera/i }));
    expect(screen.getByText(/Live Camera AR Prototype:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Allow Camera Access/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Stop Camera/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Stop Camera/i }));
    expect(stopMock).toHaveBeenCalled();
  });

  it('handles denied camera permission gracefully with Upload fallback', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(new Error('Permission denied')) },
    });

    render(
      wrap(
        <VirtualTrialModal
          open={true}
          onClose={() => {}}
          initialProductId={PRODUCTS[0].id}
        />
      )
    );

    fireEvent.click(screen.getByRole('tab', { name: /Live Camera/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start Camera/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Camera permission was denied/i);
    });
    expect(screen.getByRole('button', { name: /Switch to Upload Photo/i })).toBeInTheDocument();
  });

  it('grounds AI Stylist recommendations strictly in the 4 verified MADVIRA products', async () => {
    const prompts = ['black night', 'white travel', 'red bold', 'grey everyday'];
    const returnedIds = new Set<string>();

    for (const p of prompts) {
      const recs = await mockStylistService.getRecommendations(p);
      for (const r of recs) {
        expect(PRODUCTS.some((prod) => prod.id === r.productId)).toBe(true);
        returnedIds.add(r.productId);
      }
    }
    expect(returnedIds.size).toBe(4);

    render(wrap(<StyleAssistant />));
    fireEvent.click(screen.getByRole('button', { name: /Night Out/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Black$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mythic & Bold/i }));
    await waitFor(() => {
      expect(screen.getByText(/Demo-Generated Stylist Recommendation/i)).toBeInTheDocument();
    });
  });

  it('flags all 9 coming-soon categories clearly and hides alternatives until clicked', async () => {
    const unavailableQueries: Array<[string, string]> = [
      ['gym wear', 'GYM WEAR'],
      ['shirts', 'SHIRTS'],
      ['polo', 'POLOS'],
      ['cargos', 'CARGOS'],
      ['jeans', 'JEANS'],
      ['hoodies', 'HOODIES'],
      ['sweaters', 'SWEATWEAR'],
      ['trousers', 'TRACKS'],
      ['coats', 'JACKETS'],
    ];

    for (const [query, expectedCategory] of unavailableQueries) {
      const res = await analyzeStylistQuery(query);
      expect(res.comingSoonCategory).toBe(expectedCategory);
    }

    render(wrap(<StyleAssistant />));
    fireEvent.click(screen.getByRole('button', { name: /^Gym Wear$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Out of Stock · Coming Soon/i)).toBeInTheDocument();
      expect(screen.getByText(/GYM WEAR — Currently Unavailable/i)).toBeInTheDocument();
    });

    // Alternatives are hidden until user explicitly clicks Show Available Alternatives
    expect(screen.queryByRole('button', { name: /Quick Add \(M\)/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Show Available Alternatives \(T-Shirts\)/i }));
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Quick Add \(M\)/i }).length).toBeGreaterThan(0);
    });

    const marriageRes = await analyzeStylistQuery('i want one shining dress for my marriage');
    expect(marriageRes.outOfCollection).toBe(true);
  });

  it('renders AccountPage sections and keeps session addresses out of localStorage', () => {
    useAuthStore.getState().loginDemoUser('Kavitha Demo', 'demo@madvira.local');
    useAuthStore.getState().toggleWishlist(PRODUCTS[0].id);

    render(
      wrap(
        <Routes>
          <Route path="/account/*" element={<AccountPage />} />
        </Routes>,
        ['/account/addresses']
      )
    );

    expect(screen.getByRole('navigation', { name: 'Mobile account sections' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Account sections' })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Demo Name' } });
    fireEvent.change(screen.getByPlaceholderText('6-Digit Pincode'), { target: { value: '500001' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'Hyderabad' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Session Address/i }));

    expect(screen.getByText(/Demo Name — Demo Street, Hyderabad \(500001\)/i)).toBeInTheDocument();
    expect(localStorage.getItem('madvira-demo-auth') ?? '').not.toContain('Hyderabad');
  });
});
