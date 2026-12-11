import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { useUiStore } from '../../store/useUiStore';
import { Modal } from '../ui/Modal';

const TRENDING_QUERIES = ['Lunar Phoenix', 'Sunset Elephant', 'Storm Rider', 'Eastern Beast'];

export function SearchCommand() {
  const navigate = useNavigate();
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.specs.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (isSearchOpen) {
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isSearchOpen]);

  const goToProduct = (categorySlug: string, slug: string) => {
    closeSearch();
    setQuery('');
    navigate(`/product/${categorySlug}/${slug}`);
  };

  return (
    <Modal open={isSearchOpen} onClose={closeSearch} title="Search MADVIRA (Cmd+K)" maxWidthClass="max-w-xl">
      <div className="space-y-4">
        <div className="flex items-center gap-2 border border-[var(--border)] bg-[var(--surface-2)] rounded-[2px] px-3 py-2 focus-within:border-[var(--accent)]">
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <label htmlFor="cmd-search-input" className="sr-only">
            Search MADVIRA catalog
          </label>
          <input
            ref={inputRef}
            id="cmd-search-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && results.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev + 1) % results.length);
              } else if (e.key === 'ArrowUp' && results.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                goToProduct(results[activeIndex].categorySlug, results[activeIndex].slug);
              }
            }}
            placeholder="Search T-shirts, graphics, drops..."
            className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TRENDING_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuery(q)}
              className="px-2.5 py-1 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-[11px] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              {q}
            </button>
          ))}
        </div>

        <ul role="listbox" className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto">
          {results.map((p, idx) => (
            <li key={p.id}>
              <button
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                onClick={() => goToProduct(p.categorySlug, p.slug)}
                className={`w-full flex items-center justify-between gap-3 p-2.5 text-left rounded-[2px] transition-colors ${
                  idx === activeIndex ? 'bg-[var(--surface-2)]' : 'hover:bg-[var(--surface-2)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src={p.images[0]} alt={p.name} className="h-12 w-10 object-cover rounded-[2px]" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text)] truncate">{p.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">Rs. {p.price.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--accent)] shrink-0" />
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="py-8 text-center space-y-3">
              <p className="text-xs text-[var(--text-muted)]">No pieces matched your search.</p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="px-4 py-2 rounded-[2px] bg-[var(--accent)] text-[#0F0F0F] text-[11px] font-semibold uppercase tracking-wider"
              >
                Reset Search
              </button>
            </li>
          )}
        </ul>
      </div>
    </Modal>
  );
}
