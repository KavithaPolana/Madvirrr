import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { useCatalogStore } from '../store/useCatalogStore';
import { useUiStore } from '../store/useUiStore';
import { HeroCarousel } from '../components/catalog/HeroCarousel';
import { MarqueeStrip } from '../components/catalog/MarqueeStrip';
import { BrandPromoSwitcher } from '../components/catalog/BrandPromoSwitcher';
import { ProductCard } from '../components/catalog/ProductCard';
import { ReviewsSection } from '../components/catalog/ReviewsSection';

export function HomePage() {
  const openNotifyModal = useUiStore((s) => s.openNotifyModal);
  const openVton = useUiStore((s) => s.openVton);
  const openStylist = useUiStore((s) => s.openStylist);
  const waitlistCategories = useCatalogStore((s) => s.waitlistCategories);

  const [expandedCatId, setExpandedCatId] = useState(CATEGORIES[0].id);
  const accordionRef = useRef<HTMLDivElement>(null);

  const scrollCollections = (dir: -1 | 1) => {
    accordionRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <div className="space-y-12 pb-24 md:pb-12">
      {/* 1. Editorial Hero Carousel */}
      <HeroCarousel />

      {/* 1b. Manifesto & Rotating Studio Seal */}
      <BrandPromoSwitcher />

      {/* 2. Latest Oversized T-Shirts */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C25E44]">
              Drop 01 · 260 GSM Combed Cotton
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#163A34] mt-1">
              Premium Oversized T-Shirts
            </h2>
          </div>
          <Link
            to="/shop"
            className="h-9 px-4 rounded-lg border border-[var(--line)] inline-flex items-center text-xs font-semibold uppercase tracking-wider text-[#163A34] hover:border-[#163A34]"
          >
            Explore All
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. Dual Highlighted AI Experience (Matched Calm Oat Surface — No Green Card) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#C25E44] text-[#F6F3EC] text-[10px] font-bold uppercase tracking-widest whitespace-nowrap shrink-0">
            New Studio Tech
          </span>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#163A34]">
            Try &amp; Style Before You Buy
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Highlight 1: AI Virtual Trial Room */}
          <div className="rounded-2xl bg-[#EDE7DB] text-[#163A34] p-6 sm:p-7 border-2 border-[#C25E44]/50 flex flex-col justify-between gap-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C25E44] text-[#F6F3EC] text-[10px] font-bold uppercase tracking-widest">
                  <Sparkles className="h-3 w-3" /> Highlighted · AI Try-On
                </span>
                <h2 className="font-display text-2xl sm:text-3xl text-[#163A34]">
                  AI Virtual Trial Room
                </h2>
                <p className="text-sm text-[#4E5B56] leading-relaxed">
                  Upload your photo or turn on your live camera to see how any MADVIRA oversized tee
                  fits your look in seconds.
                </p>
              </div>
              <img
                src={PRODUCTS[0].images[0]}
                alt="AI Virtual Try-On preview"
                className="hidden sm:block w-24 h-28 rounded-xl object-cover border border-[#C25E44]/40 shrink-0"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openVton(PRODUCTS[0].id)}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#C25E44] hover:bg-[#AD4F37] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Camera className="h-4 w-4" />
                <span>Launch AI Try-On</span>
              </button>
              <span className="text-xs text-[#4E5B56]">Photo Upload + Live Camera</span>
            </div>
          </div>

          {/* Highlight 2: AI Stylist Chatbot */}
          <div className="rounded-2xl bg-[#EDE7DB] text-[#163A34] p-6 sm:p-7 border-2 border-[#163A34]/30 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#163A34] text-[#F6F3EC] text-[10px] font-bold uppercase tracking-widest">
                <MessageSquareText className="h-3 w-3 text-[#F2B5A3]" /> Highlighted · AI Stylist
              </span>
              <h2 className="font-display text-2xl sm:text-3xl text-[#163A34]">
                Personal AI Style Chat
              </h2>
              <p className="text-sm text-[#4E5B56] leading-relaxed">
                Not sure which graphic or color suits your occasion? Chat with our AI Stylist for
                instant outfit picks and pairing tips.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openStylist}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#163A34] hover:bg-[#C25E44] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Sparkles className="h-4 w-4 text-[#F2B5A3]" />
                <span>Ask AI Stylist Now</span>
              </button>
              <Link
                to="/ai-stylist"
                className="text-xs font-semibold uppercase tracking-wider text-[#163A34] hover:text-[#C25E44]"
              >
                Open Full Stylist →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Tactile Clipped Customer Reviews (Horizontal Scroll) */}
      <ReviewsSection />

      {/* 4b. Continuous Brand Scroll Ticker */}
      <MarqueeStrip />

      {/* 5. Collections — Option C: Spacious Scrollable Expandable Accordion */}
      <section id="collections" className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C25E44]">
              Expandable Wardrobe · All 10 Categories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#163A34] mt-1">
              Collections
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCollections(-1)}
              aria-label="Scroll collections left"
              className="h-9 w-9 rounded-full border border-[#163A34]/30 bg-[#EDE7DB] text-[#163A34] hover:bg-[#163A34] hover:text-[#F6F3EC] grid place-items-center transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCollections(1)}
              aria-label="Scroll collections right"
              className="h-9 w-9 rounded-full border border-[#163A34]/30 bg-[#EDE7DB] text-[#163A34] hover:bg-[#163A34] hover:text-[#F6F3EC] grid place-items-center transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Spacious Horizontal Scrollable Accordion */}
        <div
          ref={accordionRef}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 h-[360px] sm:h-[400px]"
        >
          {CATEGORIES.map((cat, idx) => {
            const isExpanded = cat.id === expandedCatId;
            const isLive = cat.status === 'active';
            const joined = waitlistCategories.includes(cat.name);
            const num = String(idx + 1).padStart(2, '0');

            return (
              <div
                key={cat.id}
                onMouseEnter={() => setExpandedCatId(cat.id)}
                onClick={() => setExpandedCatId(cat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpandedCatId(cat.id);
                  }
                }}
                aria-expanded={isExpanded}
                className={`relative shrink-0 snap-start rounded-2xl overflow-hidden border transition-all duration-500 cursor-pointer flex flex-col justify-end ${
                  isExpanded
                    ? 'w-[290px] sm:w-[340px] border-[#C25E44] shadow-lg'
                    : 'w-[84px] sm:w-[96px] border-[var(--line)] hover:border-[#163A34]'
                }`}
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                      isExpanded ? 'scale-100 opacity-100' : 'scale-110 opacity-45'
                    }`}
                  />
                )}

                <div
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{
                    background: isExpanded
                      ? 'linear-gradient(180deg, rgba(22,58,52,0.12) 0%, rgba(22,58,52,0.88) 100%)'
                      : 'rgba(22,58,52,0.72)',
                  }}
                />

                {/* Collapsed Label */}
                {!isExpanded && (
                  <div className="relative z-10 h-full p-4 flex flex-col items-center justify-end gap-3 text-[#F6F3EC]">
                    <span className="font-mono text-xs text-[#F2B5A3]">{num}</span>
                    <span className="font-display text-sm tracking-wider [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
                      {cat.name}
                    </span>
                  </div>
                )}

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="relative z-10 p-6 flex flex-col justify-end gap-3 text-[#F6F3EC]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#F2B5A3]">{num}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isLive ? 'bg-[#C25E44] text-[#F6F3EC]' : 'bg-[#F6F3EC]/20 text-[#F6F3EC]'
                        }`}
                      >
                        {isLive ? 'Live Now' : 'Coming Soon'}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl">{cat.name}</h3>

                    {isLive ? (
                      <Link
                        to="/shop"
                        onClick={(e) => e.stopPropagation()}
                        className="self-start inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-[#C25E44] hover:bg-[#AD4F37] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <span>Shop {cat.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openNotifyModal(cat.name);
                        }}
                        className="self-start inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-[#F6F3EC] hover:bg-[#C25E44] text-[#163A34] hover:text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        {joined ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Waitlist Joined</span>
                          </>
                        ) : (
                          <>
                            <Bell className="h-3.5 w-3.5" />
                            <span>Notify Me</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Live from the Studio (6-tile Grid) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C25E44]">
              @madvira.official
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#163A34] mt-1">
              Live from the Studio
            </h2>
          </div>
          <a
            href="https://instagram.com/madvira.official"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold uppercase tracking-wider text-[#163A34] hover:text-[#C25E44]"
          >
            Follow on Instagram →
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { src: PRODUCTS[0].images[0], product: PRODUCTS[0] },
            { src: PRODUCTS[1].images[0], product: PRODUCTS[1] },
            { src: PRODUCTS[2].images[0], product: PRODUCTS[2] },
            { src: PRODUCTS[3].images[0], product: PRODUCTS[3] },
            { src: PRODUCTS[0].images[1] ?? PRODUCTS[0].images[0], product: PRODUCTS[0] },
            { src: PRODUCTS[1].images[1] ?? PRODUCTS[1].images[0], product: PRODUCTS[1] },
          ].map((item, idx) => (
            <Link
              key={idx}
              to={`/product/${item.product.categorySlug}/${item.product.slug}`}
              aria-label={`Shop ${item.product.name}`}
              className="aspect-square rounded-xl overflow-hidden border border-[var(--line)] bg-[#EDE7DB] hover:border-[#C25E44] transition-colors"
            >
              <img
                src={item.src}
                alt={`${item.product.name} studio look ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
