import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PRODUCTS } from '../../data/products';

const DEMO_SALES = [
  { who: 'Manoj Kumar from Vijayawada purchased', product: 'Sunset Elephant', time: '5 hours ago · LIVE', img: PRODUCTS[1].images[0] },
  { who: 'Harsha Vardhan from Hyderabad purchased', product: 'Lunar Phoenix', time: '2 hours ago · LIVE', img: PRODUCTS[0].images[0] },
];

export function SalesPopup() {
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(
      (entries) => setFooterVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(footer);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (dismissed) return;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let intervalTimer: ReturnType<typeof setInterval> | undefined;

    const trigger = () => {
      setVisible(true);
      hideTimer = setTimeout(() => {
        setVisible(false);
        setIdx((prev) => prev + 1);
      }, 6000);
    };

    const startTimer = setTimeout(() => {
      trigger();
      intervalTimer = setInterval(trigger, 20000);
    }, 9000);

    return () => {
      clearTimeout(startTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (intervalTimer) clearInterval(intervalTimer);
    };
  }, [dismissed]);

  if (pathname !== '/' || dismissed || !visible || footerVisible) return null;

  const current = DEMO_SALES[idx % DEMO_SALES.length];

  return (
    <aside
      role="status"
      aria-live="polite"
      className="hidden md:flex fixed left-4 bottom-4 z-25 w-[min(340px,calc(100%-32px))] items-center gap-3 p-3 pr-10 rounded-[20px] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] shadow-2xl"
    >
      <img
        src={current.img}
        alt={current.product}
        className="w-14 h-14 rounded-[14px] object-cover shrink-0 bg-[var(--surface)]"
      />
      <div className="grid text-[14px] leading-snug">
        <small className="text-[var(--muted)]">{current.who}</small>
        <b className="font-semibold text-[var(--ink)]">{current.product}</b>
        <small className="text-[var(--muted)]">{current.time}</small>
      </div>
      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          setVisible(false);
        }}
        aria-label="Dismiss notification"
        className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full text-[var(--muted)] hover:text-[var(--ink)] text-xl leading-none grid place-items-center"
      >
        &times;
      </button>
    </aside>
  );
}
