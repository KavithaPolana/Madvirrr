import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LayoutShell } from './components/layout/LayoutShell';
import { ProductCardSkeleton } from './components/ui/Skeleton';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { SearchPage } from './pages/SearchPage';
import { resetBodyScroll } from './utils/scrollLock';
import {
  AboutPage,
  AiStylistPage,
  CartPage,
  CollectionsPage,
  NotFoundPage,
  ReviewsPage,
} from './pages/RoutePages';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const ShopPage = lazy(() =>
  import('./pages/ShopPage').then((m) => ({ default: m.ShopPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const PolicyPage = lazy(() =>
  import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage }))
);
const SupportPage = lazy(() =>
  import('./pages/SupportPage').then((m) => ({ default: m.SupportPage }))
);
const BlogsPage = lazy(() =>
  import('./pages/BlogsPage').then((m) => ({ default: m.BlogsPage }))
);

function RouteFallback() {
  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 grid grid-cols-2 lg:grid-cols-4 gap-6">
      <ProductCardSkeleton />
      <ProductCardSkeleton />
      <ProductCardSkeleton />
      <ProductCardSkeleton />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    resetBodyScroll();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <LazyMotion features={domAnimation}>
        <BrowserRouter>
          <ScrollToTop />
          <LayoutShell>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/product/:category/:slug" element={<ProductDetailPage />} />
                <Route
                  path="/search"
                  element={<SearchPage />}
                />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/account/*" element={<AccountPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/support" element={<Navigate to="/contact" replace />} />
                <Route path="/contact" element={<SupportPage />} />
                <Route path="/blogs" element={<BlogsPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/shipping" element={<PolicyPage kind="shipping" />} />
                <Route path="/returns-exchange" element={<PolicyPage kind="returns" />} />
                <Route path="/privacy" element={<PolicyPage kind="privacy" />} />
                <Route path="/terms" element={<PolicyPage kind="terms" />} />
                <Route
                  path="/success"
                  element={<OrderSuccessPage />}
                />
                <Route path="/collections" element={<CollectionsPage />} />
                <Route path="/ai-stylist" element={<AiStylistPage />} />
                <Route path="/collection/:category" element={<Navigate to="/shop" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </LayoutShell>
        </BrowserRouter>
      </LazyMotion>
    </ErrorBoundary>
  );
}
export default App;
