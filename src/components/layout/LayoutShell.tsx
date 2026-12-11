import type { ReactNode } from 'react';
import { useUiStore } from '../../store/useUiStore';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { SearchCommand } from './SearchCommand';
import { AuthModal } from './AuthModal';
import { NotifyModal } from './NotifyModal';
import { CookieModal } from './CookieModal';
import { StylistChatbotDrawer } from './StylistChatbotDrawer';
import { SalesPopup } from './SalesPopup';
import { ToastHost } from '../ui/ToastHost';
import { VirtualTrialModal } from '../pdp/VirtualTrialModal';

export function LayoutShell({ children }: { children: ReactNode }) {
  const vtonProductId = useUiStore((s) => s.vtonProductId);
  const closeVton = useUiStore((s) => s.closeVton);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-[#163A34] focus:text-[#F6F3EC] focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
      >
        Skip to content
      </a>

      <AnnouncementBar />
      <Header />
      <MobileNav />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />

      <CartDrawer />
      <SearchCommand />
      <AuthModal />
      <NotifyModal />
      <CookieModal />
      <StylistChatbotDrawer />
      <SalesPopup />
      <ToastHost />

      {vtonProductId && (
        <VirtualTrialModal
          open={Boolean(vtonProductId)}
          onClose={closeVton}
          initialProductId={vtonProductId}
        />
      )}
    </div>
  );
}
