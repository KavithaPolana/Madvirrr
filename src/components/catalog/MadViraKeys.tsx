import { useEffect, useRef, useState, type CSSProperties } from 'react';

const LETTERS = ['M', 'A', 'D', 'V', 'I', 'R', 'A'];

export function MadViraKeys() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="pt-14" aria-label="Madvira">
      <div
        ref={rowRef}
        className={`mv-keyrow grid grid-cols-7 gap-2 sm:gap-4 md:gap-5 ${inView ? 'in' : ''}`}
      >
        {LETTERS.map((ch, idx) => (
          <span
            key={`${ch}-${idx}`}
            className="mv-key"
            style={{ '--d': idx } as CSSProperties}
          >
            {ch}
          </span>
        ))}
      </div>
    </section>
  );
}
