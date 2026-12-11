import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function BrandPromoSwitcher() {
  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6" aria-label="MADVIRA Brand Manifesto">
      <div className="rounded-2xl bg-[#EDE7DB] border border-[var(--line)] p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-3 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C25E44]">
            MADVIRA Manifesto
          </p>
          <h2 className="font-display text-2xl sm:text-4xl text-[#163A34] leading-tight">
            Every tee starts as a drawing. Built in 260 GSM combed cotton.
          </h2>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#163A34] hover:text-[#C25E44] pt-1"
          >
            <span>Our Story</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative w-[140px] h-[140px] shrink-0">
          <svg
            className="animate-spin-40s w-full h-full text-[#163A34]"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            <defs>
              <path
                id="mv-promo-seal"
                d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"
              />
            </defs>
            <text fontFamily="Inter, sans-serif" fontWeight="700" fontSize="11" fill="currentColor">
              <textPath href="#mv-promo-seal" textLength="480" lengthAdjust="spacing">
                MADVIRA • DROP 01 • BE BOLD • BE MAD •
              </textPath>
            </text>
          </svg>
          <img
            src="/logo.png"
            alt="MADVIRA seal"
            className="absolute inset-0 m-auto w-16 h-16 rounded-full object-cover border-2 border-[#C25E44]"
          />
        </div>
      </div>
    </section>
  );
}
