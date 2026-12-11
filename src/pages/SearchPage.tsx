import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/catalog/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';

export function SearchPage() {
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q) ||
        p.artworkStory.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="bg-[#F6F3EC] text-[#163A34] min-h-[70vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="max-w-xl space-y-3">
          <h1 className="font-display text-3xl text-[#163A34]">Search Catalog</h1>
          <div className="relative">
            <Search className="h-4 w-4 text-[#4E5B56] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search oversized tees by name, color, or print..."
              aria-label="Search products"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#163A34]/20 bg-white text-sm text-[#163A34] focus:outline-none focus:border-[#C25E44]"
            />
          </div>
        </div>

        {matches.length === 0 ? (
          <EmptyState
            title="No matching tees found"
            description={`No products matched "${query}". Try searching Black, Off-White, Red, or Grey.`}
            actionLabel="Show All Tees"
            onAction={() => setQuery('')}
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {matches.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
