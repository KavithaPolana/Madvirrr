import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import type { GarmentSize } from '../types/product';
import { ProductCard } from '../components/catalog/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';

type SortOption = 'newest' | 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc';

const SIZES: GarmentSize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export function ShopPage() {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<SortOption>('newest');
  const [quickFilter, setQuickFilter] = useState<'all' | 'top_rated'>('all');
  const [selectedSize, setSelectedSize] = useState<GarmentSize | 'ALL'>('ALL');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const colorOptions = useMemo(
    () => ['ALL', ...Array.from(new Set(PRODUCTS.map((p) => p.colorName)))],
    []
  );

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];
    if (selectedSize !== 'ALL') {
      list = list.filter((p) => p.sizes.includes(selectedSize));
    }
    if (selectedColor !== 'ALL') {
      list = list.filter((p) => p.colorName === selectedColor);
    }
    if (quickFilter === 'top_rated') {
      list = list.filter((p) => p.rating >= 4.6);
    }
    if (sort === 'name_asc') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'name_desc') list.sort((a, b) => b.name.localeCompare(a.name));
    else if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [selectedSize, selectedColor, sort, quickFilter]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[var(--line)] pb-4">
        <h1 className="font-display text-3xl text-[#163A34]">SHOP</h1>
        <p className="text-sm text-[#4E5B56] mt-1">
          Heavyweight 260 GSM oversized graphic tees.
        </p>
      </div>

      {/* Clean Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-[var(--line)] text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[#163A34]">{filtered.length} Pieces Curated</span>
          <button
            type="button"
            onClick={() => setQuickFilter((q) => (q === 'top_rated' ? 'all' : 'top_rated'))}
            aria-pressed={quickFilter === 'top_rated'}
            className={`h-8 px-3.5 rounded-lg border font-semibold transition-colors ${
              quickFilter === 'top_rated'
                ? 'bg-[#163A34] text-[#F6F3EC] border-[#163A34]'
                : 'border-[var(--line)] text-[#163A34] hover:border-[#163A34]'
            }`}
          >
            Top Rated (4.6★+)
          </button>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by color">
            {colorOptions.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`h-8 px-3 rounded-full border text-[11px] font-semibold transition-colors ${
                  selectedColor === color
                    ? 'bg-[#C25E44] text-white border-[#C25E44]'
                    : 'bg-[#F6F3EC] text-[#163A34] border-[var(--line)] hover:border-[#163A34]'
                }`}
              >
                {color === 'ALL' ? 'All Colors' : color}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRODUCTS.length >= 12 && (
            <button
              type="button"
              onClick={() => setFiltersOpen((p) => !p)}
              className="h-8 px-3 rounded-lg border border-[var(--line)] inline-flex items-center gap-1.5 font-semibold"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>
          )}

          <button
            type="button"
            aria-pressed={layout === 'grid'}
            onClick={() => setLayout('grid')}
            className={`h-8 px-3 rounded-lg border font-semibold ${
              layout === 'grid'
                ? 'bg-[#163A34] text-[#F6F3EC] border-[#163A34]'
                : 'border-[var(--line)] text-[#163A34]'
            }`}
          >
            Grid
          </button>
          <button
            type="button"
            aria-pressed={layout === 'list'}
            onClick={() => setLayout('list')}
            className={`h-8 px-3 rounded-lg border font-semibold ${
              layout === 'list'
                ? 'bg-[#163A34] text-[#F6F3EC] border-[#163A34]'
                : 'border-[var(--line)] text-[#163A34]'
            }`}
          >
            List
          </button>

          <label className="inline-flex items-center gap-2">
            <span className="sr-only">Sort by</span>
            <select
              id="shop-sort"
              name="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="h-8 rounded-lg border border-[var(--line)] bg-[#F6F3EC] text-[#163A34] px-2.5 text-xs font-medium"
            >
              <option value="newest">Newest</option>
              <option value="name_asc">Name A to Z</option>
              <option value="name_desc">Name Z to A</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {PRODUCTS.length >= 12 && filtersOpen && (
        <div className="p-4 rounded-xl bg-[#EDE7DB] border border-[var(--line)] flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSize('ALL')}
            className="h-8 px-3 rounded-lg border border-[var(--line)] bg-[#F6F3EC] text-xs font-semibold"
          >
            All Sizes
          </button>
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedSize(s)}
              className="h-8 px-3 rounded-lg border border-[var(--line)] bg-[#F6F3EC] text-xs font-semibold"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No pieces matched"
          description="Reset filters to view all 4 heavyweight MADVIRA drops."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuickFilter('all');
            setSelectedSize('ALL');
            setSort('newest');
          }}
        />
      ) : (
        <div
          className={
            layout === 'list'
              ? 'grid grid-cols-1 gap-4'
              : 'grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'
          }
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} listMode={layout === 'list'} />
          ))}
        </div>
      )}
    </div>
  );
}
