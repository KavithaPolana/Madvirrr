import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Search } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { useCatalogStore } from '../store/useCatalogStore';
import { PROVISIONAL_POLICIES } from '../data/policies';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/catalog/ProductCard';
import { ReviewsSection } from '../components/catalog/ReviewsSection';
import { AiStylistSection } from '../components/catalog/AiStylistSection';
import { useCartStore } from '../store/useCartStore';
import { useUiStore } from '../store/useUiStore';

export function CartPage() {
  const items = useCartStore((s) => s.items);
  const getTotals = useCartStore((s) => s.getTotals);
  const totals = getTotals();

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <h1 className="font-display text-4xl">YOUR CART ({totals.itemCount})</h1>
      {items.length === 0 ? (
        <EmptyState
          title="Your Cart is Empty"
          description="Explore the 4-piece MADVIRA T-shirt drop to test cart and checkout."
          actionLabel="Explore Collection"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size}`}
              className="flex items-center justify-between border border-[var(--line)] bg-[var(--surface)] rounded-[24px] p-5"
            >
              <div>
                <p className="font-semibold text-base">{item.name}</p>
                <p className="text-sm text-[var(--muted)]">
                  Size {item.size} · Qty {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-base">
                Rs. {(item.unitPrice * item.quantity).toLocaleString('en-IN')}
              </p>
            </div>
          ))}
          <div className="flex justify-between items-center border-t border-[var(--line)] pt-4">
            <span className="font-semibold text-base">
              Subtotal ({totals.itemCount} items): Rs. {totals.subtotal.toLocaleString('en-IN')}
            </span>
            <Link to="/checkout">
              <Button>Proceed to Demo Checkout</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function AiStylistPage() {
  return (
    <div className="max-w-[1320px] mx-auto px-6 pb-12">
      <h1 className="sr-only">AI Stylist</h1>
      <AiStylistSection />
    </div>
  );
}

export function CollectionsPage() {
  const openNotifyModal = useUiStore((s) => s.openNotifyModal);
  const waitlistCategories = useCatalogStore((s) => s.waitlistCategories);

  const activeCategory = CATEGORIES.find((c) => c.status === 'active') ?? CATEGORIES[0];
  const comingSoonCategories = CATEGORIES.filter((c) => c.status !== 'active');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[var(--line)] pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C25E44]">
          All 10 Categories
        </p>
        <h1 className="font-display text-3xl text-[#163A34] mt-1">COLLECTIONS</h1>
        <p className="text-sm text-[#4E5B56] mt-1">
          The building blocks of your wardrobe.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <Link
          to="/shop"
          className="col-span-2 sm:col-span-1 relative aspect-[4/5] rounded-xl overflow-hidden border-2 border-[#C25E44] group"
        >
          <img
            src={activeCategory.image}
            alt={activeCategory.name}
            className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#163A34]/90 via-[#163A34]/30 to-transparent" />
          <div className="relative z-10 h-full p-4 flex flex-col justify-end text-[#F6F3EC]">
            <span className="self-start px-2 py-0.5 rounded bg-[#C25E44] text-[10px] font-bold uppercase tracking-wider">
              Live Now
            </span>
            <h2 className="font-display text-xl mt-1.5">{activeCategory.name}</h2>
            <p className="text-[11px] text-[#DCE6E2]">4 Oversized Tees</p>
          </div>
        </Link>

        {comingSoonCategories.map((cat) => {
          const joined = waitlistCategories.includes(cat.name);
          return (
            <div
              key={cat.id}
              className="relative aspect-[4/5] rounded-xl overflow-hidden border border-[var(--line)] bg-[#EDE7DB] group"
            >
              {cat.image && (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#163A34]/90 via-[#163A34]/35 to-transparent" />
              <div className="relative z-10 h-full p-4 flex flex-col justify-end text-[#F6F3EC]">
                <span className="self-start px-2 py-0.5 rounded bg-[#163A34]/85 border border-[#F6F3EC]/25 text-[10px] font-semibold uppercase tracking-wider text-[#F2B5A3]">
                  Coming Soon
                </span>
                <h2 className="font-display text-lg mt-1.5">{cat.name}</h2>
                <button
                  type="button"
                  onClick={() => openNotifyModal(cat.name)}
                  className="mt-2 self-start inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#F6F3EC] text-[#163A34] hover:bg-[#C25E44] hover:text-[#F6F3EC] text-[11px] font-semibold transition-colors"
                >
                  {joined ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Joined</span>
                    </>
                  ) : (
                    <span>Notify Me</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="max-w-[1320px] mx-auto px-6 py-10 space-y-10">
      <div className="space-y-4">
        <h1 className="font-display text-[clamp(34px,5.6vw,76px)] leading-[1.05] tracking-[-0.035em] max-w-[20ch]">
          Every tee starts as a drawing. We print it big and let it be loud.
        </h1>
        <p className="text-[15px] text-[var(--muted)]">
          Draft line: replace with the brand&apos;s own words.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[var(--surface)] rounded-[28px] p-8 space-y-3">
          <h2 className="font-display text-2xl">What we make</h2>
          <p className="text-[18px] text-[var(--ink)]">
            Oversized tees today. Jackets and gym wear are coming soon.
          </p>
        </div>
        <div className="bg-[var(--surface)] rounded-[28px] p-8 space-y-3">
          <h2 className="font-display text-2xl">Our story</h2>
          <p className="text-[18px] text-[var(--ink)]">[Add the Madvira story here.]</p>
        </div>
      </div>
    </div>
  );
}

export function ReviewsPage() {
  return (
    <div className="max-w-[1320px] mx-auto px-6 pb-10">
      <h1 className="sr-only">Customer Reviews</h1>
      <ReviewsSection />
    </div>
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : '/shop');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-16 space-y-14">
      <div className="max-w-xl mx-auto text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--or)]">ERROR 404</p>
        <h1 className="font-display text-5xl md:text-7xl leading-none">PAGE NOT FOUND</h1>
        <p className="text-base text-[var(--muted)]">
          This drop or route does not exist. Search our catalog or explore the latest tees below.
        </p>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[var(--muted)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search MADVIRA drops..."
              className="w-full h-12 pl-11 pr-4 rounded-full bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)]"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </div>

      <div className="space-y-6">
        <h2 className="font-display text-3xl">Best sellers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function InfoPage({ title, summary }: { title: string; summary: string }) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-14 space-y-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--or)]">
        MADVIRA Demo
      </p>
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="text-base text-[var(--muted)] leading-relaxed">{summary}</p>
      <p className="text-xs text-[var(--muted)] border-t border-[var(--line)] pt-4">
        {PROVISIONAL_POLICIES.returnWindowLabel} · {PROVISIONAL_POLICIES.paymentLabel}
      </p>
    </div>
  );
}
