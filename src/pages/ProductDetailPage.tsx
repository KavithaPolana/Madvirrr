import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, Minus, Plus, Ruler, Share2, Sparkles, Star } from 'lucide-react';
import { PRODUCTS, getProductBySlug } from '../data/products';
import { PROVISIONAL_POLICIES } from '../data/policies';
import type { GarmentSize } from '../types/product';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useCatalogStore } from '../store/useCatalogStore';
import { useUiStore } from '../store/useUiStore';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { StickyGallery } from '../components/pdp/StickyGallery';
import { SizeChartModal } from '../components/pdp/SizeChartModal';
import { FitFinderModal } from '../components/pdp/FitFinderModal';
import { PolicyStrip } from '../components/pdp/PolicyStrip';
import { PincodeChecker } from '../components/pdp/PincodeChecker';
import { VirtualTrialModal } from '../components/pdp/VirtualTrialModal';
import { ProductCard } from '../components/catalog/ProductCard';

type InfoTab = 'details' | 'artwork' | 'washcare' | 'shipping';

export function ProductDetailPage() {
  const { slug = 'lunar-phoenix' } = useParams();
  const navigate = useNavigate();
  const product = getProductBySlug(slug);

  const [selectedSize, setSelectedSize] = useState<GarmentSize>('L');
  const [quantity, setQuantity] = useState(1);
  const [addedFlash, setAddedFlash] = useState(false);
  const [activeTab, setActiveTab] = useState<InfoTab>('details');
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [fitFinderOpen, setFitFinderOpen] = useState(false);
  const [vtonOpen, setVtonOpen] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const user = useAuthStore((s) => s.user);
  const wishlistIds = useAuthStore((s) => s.wishlistIds);
  const toggleWishlist = useAuthStore((s) => s.toggleWishlist);
  const recentlyViewedIds = useCatalogStore((s) => s.recentlyViewedIds);
  const recordView = useCatalogStore((s) => s.recordView);
  const pushToast = useUiStore((s) => s.pushToast);
  const openCart = useUiStore((s) => s.openCart);
  const openAuth = useUiStore((s) => s.openAuth);

  useEffect(() => {
    if (product) {
      recordView(product.id);
      setQuantity(1);
      setAddedFlash(false);
    }
  }, [product, recordView]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16">
        <EmptyState
          title="Product Not Found"
          description="This item is not in the 4-piece MADVIRA demo catalog."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const related = PRODUCTS.filter((p) => p.id !== product.id);
  const recentlyViewed = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleAddToCart = () => {
    addItem(product, selectedSize, quantity);
    setAddedFlash(true);
    pushToast(`Added ${product.name} (${selectedSize}) to bag.`, 'success');
    setTimeout(() => setAddedFlash(false), 1200);
  };

  const handleBuyNow = () => {
    addItem(product, selectedSize, quantity);
    if (!user) {
      pushToast('Please sign in to place your order and track it in My Orders.', 'info');
      openAuth();
      return;
    }
    navigate('/checkout');
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images,
    description: product.artworkStory,
    brand: { '@type': 'Brand', name: 'MADVIRA' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability: 'https://schema.org/InStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <div className="bg-[#F6F3EC] text-[#163A34] pb-24 md:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-14">
        <div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4E5B56] hover:text-[#C25E44] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Shop</span>
          </Link>
        </div>

        {/* Clean 50 / 50 Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <div>
            <StickyGallery images={product.images} productName={product.name} />
          </div>

          <div className="bg-white rounded-2xl border border-[#163A34]/12 p-5 sm:p-7 space-y-6 shadow-sm">
            <div className="space-y-2.5 border-b border-[#163A34]/10 pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C25E44]">
                  {product.specs.fabricLabel} · {product.specs.fitLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4E5B56]">
                  <Star className="h-3.5 w-3.5 fill-[#C25E44] text-[#C25E44]" />
                  {product.rating} ({product.reviewCount})
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#163A34] leading-tight">
                  {product.name}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    toggleWishlist(product.id);
                    pushToast(isWishlisted ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
                  }}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-full border border-[#163A34]/15 bg-[#F6F3EC] hover:border-[#C25E44] shrink-0 transition-colors"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isWishlisted ? 'fill-[#C25E44] text-[#C25E44]' : 'text-[#163A34]'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-bold text-[#163A34]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <span className="text-sm line-through text-[#4E5B56]">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#C25E44]/15 text-[#C25E44] text-xs font-bold">
                  {product.discountPercent}% OFF
                </span>
              </div>
              <p className="text-xs text-[#4E5B56]">
                Inclusive of all taxes · Prepaid orders only (No COD)
              </p>
            </div>

            {/* Size Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#163A34]">
                  Select Size: <strong className="text-[#C25E44]">{selectedSize}</strong>
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFitFinderOpen(true)}
                    className="text-xs font-semibold text-[#C25E44] hover:underline"
                  >
                    Fit Finder
                  </button>
                  <button
                    type="button"
                    onClick={() => setSizeChartOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4E5B56] hover:text-[#163A34]"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    <span>Size Chart</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Select size">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 rounded-lg text-sm font-semibold border transition-colors ${
                        active
                          ? 'bg-[#163A34] text-[#F6F3EC] border-[#163A34]'
                          : 'bg-[#F6F3EC] text-[#163A34] border-[#163A34]/20 hover:border-[#163A34]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity — separated cleanly on its own row */}
            <div className="flex items-center justify-between gap-4 py-3 border-y border-[#163A34]/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#163A34]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#163A34]/20 bg-[#F6F3EC] rounded-lg h-10">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-full px-3.5 text-[#163A34] hover:bg-[#EDE7DB] rounded-l-lg"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-4 text-sm font-semibold text-[#163A34]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                  aria-label="Increase quantity"
                  className="h-full px-3.5 text-[#163A34] hover:bg-[#EDE7DB] rounded-r-lg"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Big Primary Actions: Add to Cart + Buy Now */}
            <div className="space-y-3 pt-1">
              <Button className="w-full h-12 rounded-xl text-sm" onClick={handleAddToCart}>
                {addedFlash ? (
                  <span className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4" /> Added to Bag
                  </span>
                ) : (
                  `Add to Cart · ₹${(product.price * quantity).toLocaleString('en-IN')}`
                )}
              </Button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-12 rounded-xl bg-[#C25E44] hover:bg-[#AD4F37] text-[#F6F3EC] text-sm font-semibold uppercase tracking-wider transition-colors"
              >
                Buy Now
              </button>

              <Button
                variant="secondary"
                className="w-full h-11 rounded-xl"
                onClick={() => setVtonOpen(true)}
              >
                <Sparkles className="h-4 w-4 text-[#C25E44]" />
                Virtual Trial Room
              </Button>

              <div className="flex items-center justify-between pt-2 text-xs text-[#4E5B56]">
                <button type="button" onClick={openCart} className="hover:text-[#C25E44] underline font-medium">
                  View Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    pushToast('Product link copied.', 'info');
                  }}
                  className="inline-flex items-center gap-1 hover:text-[#163A34] font-medium"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            <PolicyStrip />

            {/* Product Details Tabs */}
            <div className="border border-[#163A34]/12 bg-[#F6F3EC]/60 rounded-xl p-4 space-y-4">
              <div className="flex flex-nowrap overflow-x-auto gap-2 border-b border-[#163A34]/10 pb-3" role="tablist">
                {(
                  [
                    { id: 'details', label: 'Details' },
                    { id: 'artwork', label: 'Artwork' },
                    { id: 'washcare', label: 'Wash Care' },
                    { id: 'shipping', label: 'Shipping' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[#163A34] text-[#F6F3EC]'
                        : 'bg-white text-[#4E5B56] hover:text-[#163A34] border border-[#163A34]/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="text-xs sm:text-[13px] text-[#4E5B56] leading-relaxed space-y-2">
                {activeTab === 'details' && (
                  <>
                    <p className="text-[#163A34] font-medium">{product.artworkStory}</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Fabric: {product.specs.fabricLabel}</li>
                      <li>Fit: {product.specs.fitLabel}</li>
                      <li>Neckline: {product.specs.neckLabel}</li>
                    </ul>
                  </>
                )}
                {activeTab === 'artwork' && (
                  <p>{product.specs.tagline} — High-definition graphic print engineered for zero crack and lasting contrast.</p>
                )}
                {activeTab === 'washcare' && (
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Machine wash cold (30°C) inside out.</li>
                    <li>Do not tumble dry or bleach.</li>
                    <li>Iron inside out on low heat; never iron directly over artwork.</li>
                  </ul>
                )}
                {activeTab === 'shipping' && (
                  <div className="space-y-2">
                    <p>
                      Prepaid orders only (Cash on Delivery is not available). Free express shipping above ₹
                      {PROVISIONAL_POLICIES.freeShippingThresholdInr}.
                    </p>
                    <PincodeChecker />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* You May Also Like */}
        <section className="space-y-6 border-t border-[#163A34]/15 pt-10">
          <h2 className="font-display text-2xl sm:text-3xl text-[#163A34]">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="space-y-6 border-t border-[#163A34]/15 pt-10">
            <h2 className="font-display text-2xl sm:text-3xl text-[#163A34]">Recently Viewed</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {recentlyViewed.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Bottom Add to Cart Bar — positioned above MobileNav */}
      <div className="md:hidden fixed bottom-[57px] inset-x-0 z-30 bg-[#F6F3EC] border-t border-[#D8D0C2] px-4 py-2.5 flex items-center justify-between gap-2 shadow-md">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#163A34] truncate max-w-[130px]">
            {product.name}
          </p>
          <p className="text-[13px] font-semibold text-[#C25E44]">
            ₹{(product.price * quantity).toLocaleString('en-IN')} · {selectedSize}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button size="sm" className="whitespace-nowrap" onClick={handleAddToCart}>
            Add to cart
          </Button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="h-9 px-3 rounded-lg bg-[#C25E44] text-white text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap"
          >
            Buy
          </button>
        </div>
      </div>

      <SizeChartModal open={sizeChartOpen} onClose={() => setSizeChartOpen(false)} />
      <FitFinderModal
        open={fitFinderOpen}
        onClose={() => setFitFinderOpen(false)}
        onSelectSize={(size) => setSelectedSize(size)}
      />
      <VirtualTrialModal
        open={vtonOpen}
        onClose={() => setVtonOpen(false)}
        initialProductId={product.id}
      />
    </div>
  );
}
