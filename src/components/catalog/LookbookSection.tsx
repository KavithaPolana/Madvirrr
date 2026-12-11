import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../../data/products';
import { useCartStore } from '../../store/useCartStore';
import { useUiStore } from '../../store/useUiStore';
import { Button } from '../ui/Button';

const LOOKBOOK_FRAMES = [
  { id: 'hs-1', product: PRODUCTS[0] },
  { id: 'hs-2', product: PRODUCTS[2] },
];

export function LookbookSection() {
  const [activeId, setActiveId] = useState<string>(LOOKBOOK_FRAMES[0].id);
  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useUiStore((s) => s.pushToast);

  const activeFrame = LOOKBOOK_FRAMES.find((h) => h.id === activeId) ?? LOOKBOOK_FRAMES[0];

  return (
    <section className="max-w-[1320px] mx-auto px-5 md:px-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            INTERACTIVE LOOKBOOK
          </p>
          <h2 className="font-display text-3xl md:text-5xl uppercase tracking-[0.02em] leading-none text-[var(--text)] mt-1">
            SHOP THE FRAME
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {LOOKBOOK_FRAMES.map((frame, idx) => {
            const isActive = frame.id === activeId;
            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => setActiveId(frame.id)}
                aria-label={`Inspect ${frame.product.name}`}
                aria-pressed={isActive}
                className={`h-10 px-4 rounded-[2px] text-[12px] font-semibold uppercase tracking-[0.12em] border transition-colors ${
                  isActive
                    ? 'bg-[var(--accent)] text-[#0F0F0F] border-[var(--accent)]'
                    : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                0{idx + 1} · {frame.product.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative aspect-[4/3] bg-[var(--surface)] overflow-hidden rounded-[2px] border border-[var(--border)]">
          <img
            src={activeFrame.product.images[2] ?? activeFrame.product.images[0]}
            alt={`Lookbook frame featuring ${activeFrame.product.name}`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        <div className="lg:col-span-5 border border-[var(--border)] bg-[var(--surface)] rounded-[2px] p-6 flex flex-col justify-between gap-6">
          <div className="flex gap-4">
            <img
              src={activeFrame.product.images[0]}
              alt={activeFrame.product.name}
              className="h-32 w-24 object-cover bg-[var(--surface-2)] shrink-0 rounded-[2px]"
            />
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                Featured Piece
              </span>
              <h3 className="font-display text-2xl uppercase tracking-[0.02em] text-[var(--text)]">
                {activeFrame.product.name}
              </h3>
              <p className="text-[15px] font-semibold text-[var(--text)]">
                Rs. {activeFrame.product.price.toLocaleString('en-IN')}{' '}
                <span className="text-[13px] line-through text-[var(--text-muted)] font-normal ml-1">
                  Rs. {activeFrame.product.mrp.toLocaleString('en-IN')}
                </span>
              </p>
              <p className="text-[13px] text-[var(--text-muted)]">{activeFrame.product.specs.tagline}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              size="sm"
              onClick={() => {
                addItem(activeFrame.product, 'M', 1);
                pushToast(`Added ${activeFrame.product.name} (M) to cart.`, 'success');
              }}
            >
              Quick Add (M)
            </Button>
            <Link to={`/product/${activeFrame.product.categorySlug}/${activeFrame.product.slug}`}>
              <Button variant="secondary" size="sm" className="w-full">
                View Details
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
