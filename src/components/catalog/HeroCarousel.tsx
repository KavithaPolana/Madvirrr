import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { HERO_SLIDES } from '../../data/home';
import { PRODUCTS } from '../../data/products';
import { useUiStore } from '../../store/useUiStore';

const HERO_SUBTITLES = [
  'Oversized 260 GSM combed cotton. Crafted for everyday presence.',
  'Warm graphic storytelling with a relaxed dropped-shoulder drape.',
  'Structured heavyweight silhouette built to last.',
];

export function HeroCarousel() {
  const slides = HERO_SLIDES.slice(0, 3);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const openVton = useUiStore((s) => s.openVton);

  useEffect(() => {
    if (paused) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[index];
  const matchedProduct = PRODUCTS.find((p) => p.slug === current.productSlug) ?? PRODUCTS[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="New drops"
      className="relative w-full h-[460px] sm:h-[520px] bg-[#163A34] text-[#F6F3EC] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Shirt image starts softly blurred and slowly clears over ~2.8s to full sharpness */}
      <m.img
        key={`img-${current.id}`}
        src={current.desktopImage}
        alt={current.title}
        initial={{ filter: 'blur(16px)', scale: 1.03 }}
        animate={{ filter: 'blur(0px)', scale: 1 }}
        transition={{ duration: 2.8, ease: [0.35, 0.1, 0.35, 1] }}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Initial Deep Pine green veil that slowly clears away over ~2.8s */}
      <m.div
        key={`veil-${current.id}`}
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 2.8, ease: [0.35, 0.1, 0.35, 1] }}
        className="absolute inset-0 bg-[#163A34] pointer-events-none"
      />

      {/* Stronger mobile scrim + gentle left-only desktop scrim so text is always crisp */}
      <div
        className="absolute inset-0 pointer-events-none md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,58,52,0.52) 0%, rgba(22,58,52,0.82) 55%, rgba(22,58,52,0.88) 100%)',
        }}
      />
      <div
        className="hidden md:block absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(22,58,52,0.84) 0%, rgba(22,58,52,0.34) 44%, rgba(22,58,52,0) 72%)',
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-6 h-full flex flex-col justify-center items-start gap-4">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F2B5A3]">
          MADVIRA · DROP 01
        </span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl leading-none tracking-tight text-[#F6F3EC] max-w-xl">
          {current.title}
        </h1>
        <p className="text-sm sm:text-base text-[#DCE6E2] max-w-md">
          {HERO_SUBTITLES[index] ?? HERO_SUBTITLES[0]}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to={`/product/tshirts/${current.productSlug}`}
            className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#C25E44] hover:bg-[#AD4F37] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Shop Now
          </Link>
          <button
            type="button"
            onClick={() => openVton(matchedProduct.id)}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-[#F6F3EC]/50 bg-[#163A34]/60 hover:bg-[#163A34] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider backdrop-blur-sm transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F2B5A3]" />
            <span>Try On with AI</span>
          </button>
        </div>
      </div>

      {/* Controls — positioned clear of bottom-right floating AI Stylist launcher */}
      <div className="absolute bottom-6 right-5 md:bottom-auto md:top-1/2 md:-translate-y-1/2 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
          aria-label="Previous slide"
          className="h-10 w-10 rounded-full bg-[#163A34]/75 hover:bg-[#163A34] text-[#F6F3EC] border border-[#F6F3EC]/25 grid place-items-center"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
          aria-label="Next slide"
          className="h-10 w-10 rounded-full bg-[#163A34]/75 hover:bg-[#163A34] text-[#F6F3EC] border border-[#F6F3EC]/25 grid place-items-center"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Dots */}
      <div className="absolute bottom-6 left-5 sm:left-6 z-20 flex items-center gap-2">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              idx === index ? 'w-7 bg-[#C25E44]' : 'w-2 bg-[#F6F3EC]/40 hover:bg-[#F6F3EC]/70'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
