import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { HOME_REVIEWS } from '../../data/home';

const TILT_CLASSES = [
  '-rotate-2 hover:rotate-0',
  'rotate-1 hover:rotate-0',
  '-rotate-1 hover:rotate-0',
  'rotate-2 hover:rotate-0',
];

export function ReviewsSection() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section id="reviews" className="py-14 bg-[#EDE7DB] border-y border-[var(--line)] overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C25E44]">
              4.6 / 5.0 · Scroll to Read All Reviews
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#163A34] mt-1">
              Customer Reviews
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Scroll reviews left"
              className="h-9 w-9 rounded-full border border-[#163A34]/30 bg-[#F6F3EC] text-[#163A34] hover:bg-[#163A34] hover:text-[#F6F3EC] grid place-items-center transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Scroll reviews right"
              className="h-9 w-9 rounded-full border border-[#163A34]/30 bg-[#F6F3EC] text-[#163A34] hover:bg-[#163A34] hover:text-[#F6F3EC] grid place-items-center transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Clipped Garment-Tag Board (All Reviews) */}
        <div
          ref={scrollerRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory pt-4 pb-4"
        >
          {HOME_REVIEWS.map((rev, idx) => (
            <article
              key={rev.id}
              className={`relative shrink-0 w-[275px] sm:w-[295px] snap-start pt-4 transition-all duration-300 hover:-translate-y-2 ${TILT_CLASSES[idx % TILT_CLASSES.length]}`}
            >
              {/* Top Studio Binder Clip Holding the Card */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
              >
                <span className="h-3 w-5 rounded-t-full border-2 border-[#163A34] bg-transparent" />
                <span className="h-3 w-9 rounded-md bg-[#C25E44] shadow-sm border border-[#163A34]/30" />
              </div>

              {/* Garment Label Card Body */}
              <div className="h-full rounded-2xl bg-[#F6F3EC] border border-[var(--line)] p-3 shadow-md flex flex-col">
                <div className="h-full rounded-xl border border-dashed border-[#163A34]/25 p-4 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`h-3.5 w-3.5 ${
                              starIdx < rev.rating ? 'fill-[#C25E44] text-[#C25E44]' : 'text-[#D8D0C2]'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#4E5B56]">
                        TAG #{idx + 1}
                      </span>
                    </div>

                    <p className="text-sm text-[#163A34] leading-relaxed font-medium">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-dashed border-[#163A34]/20 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={rev.productImage}
                        alt={rev.productName}
                        className="h-10 w-8 rounded-md object-cover bg-[#EDE7DB] shrink-0"
                        loading="lazy"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#163A34] truncate">
                          {rev.reviewerName}
                        </p>
                        <p className="text-[11px] text-[#4E5B56] truncate">
                          {rev.productName}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/product/tshirts/${rev.productSlug}`}
                      aria-label={`View ${rev.productName}`}
                      className="h-8 w-8 rounded-full bg-[#163A34] text-[#F6F3EC] hover:bg-[#C25E44] grid place-items-center shrink-0 transition-colors"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
