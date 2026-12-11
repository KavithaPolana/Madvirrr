import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles } from 'lucide-react';
import type { GarmentSize, Product } from '../../types/product';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';

interface ProductCardProps {
  product: Product;
  listMode?: boolean;
}

export function ProductCard({ product, listMode = false }: ProductCardProps) {
  const defaultSize: GarmentSize = product.sizes.includes('M') ? 'M' : product.sizes[0];
  const [selectedSize, setSelectedSize] = useState<GarmentSize>(defaultSize);

  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useAuthStore((s) => s.wishlistIds);
  const toggleWishlist = useAuthStore((s) => s.toggleWishlist);
  const pushToast = useUiStore((s) => s.pushToast);
  const openVton = useUiStore((s) => s.openVton);

  const isWishlisted = wishlistIds.includes(product.id);
  const productUrl = `/product/${product.categorySlug}/${product.slug}`;

  const handleAdd = () => {
    addItem(product, selectedSize, 1);
    pushToast(`${product.name} (${selectedSize}) added to cart`, 'success');
  };

  return (
    <article
      className={
        listMode
          ? 'grid grid-cols-[140px_1fr] sm:grid-cols-[180px_1fr] gap-5 items-center bg-white p-4 rounded-xl border border-[#163A34]/15'
          : 'flex flex-col bg-white rounded-xl border border-[#163A34]/15 overflow-hidden hover:border-[#163A34]/40 transition-colors'
      }
    >
      <div className="relative aspect-[4/5] bg-[#F6F3EC] overflow-hidden">
        <Link to={productUrl} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </Link>

        <span className="absolute left-2.5 top-2.5 bg-[#163A34] text-[#F6F3EC] text-[11px] font-semibold px-2 py-0.5 rounded">
          {product.discountPercent}% OFF
        </span>

        <button
          type="button"
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          onClick={() => {
            toggleWishlist(product.id);
            pushToast(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
          }}
          className="absolute right-2.5 top-2.5 h-8 w-8 rounded-full bg-white/95 border border-[#163A34]/15 grid place-items-center hover:border-[#163A34]"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? 'fill-[#C25E44] text-[#C25E44]' : 'text-[#163A34]'
            }`}
          />
        </button>
      </div>

      <div className={listMode ? 'py-1 pr-2' : 'p-4 flex-1 flex flex-col justify-between gap-3'}>
        <div>
          <p className="text-[11px] font-medium text-[#4E5B56] uppercase tracking-wider">
            Oversized Tee · 260 GSM
          </p>
          <h3 className="mt-0.5 text-sm sm:text-[15px] font-bold leading-snug text-[#163A34]">
            <Link to={productUrl} className="hover:text-[#C25E44] transition-colors">
              {product.name}
            </Link>
          </h3>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm sm:text-base font-bold text-[#163A34] whitespace-nowrap">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <s className="text-xs text-[#4E5B56] whitespace-nowrap">
              ₹{product.mrp.toLocaleString('en-IN')}
            </s>
            <span className="text-xs font-semibold text-[#C25E44] whitespace-nowrap">
              ({product.discountPercent}% off)
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1 border-t border-[#163A34]/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#4E5B56]">Size:</span>
            <div className="flex flex-wrap gap-1" role="group" aria-label={`Choose a size for ${product.name}`}>
              {product.sizes.map((size) => {
                const pressed = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setSelectedSize(size)}
                    className={`h-7 min-w-[30px] px-1.5 rounded border text-[11px] font-semibold transition-colors ${
                      pressed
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

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className="h-9 px-3 rounded-lg bg-[#163A34] hover:bg-[#C25E44] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => openVton(product.id)}
              title="Try this tee in the AI Virtual Trial Room"
              className="h-9 px-3 rounded-lg border border-[#163A34]/25 bg-[#F6F3EC] hover:border-[#C25E44] hover:text-[#C25E44] text-[#163A34] text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C25E44]" />
              <span>Try On</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
