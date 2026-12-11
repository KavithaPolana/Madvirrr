import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useUiStore } from '../../store/useUiStore';
import { Drawer } from '../ui/Drawer';
import { StyleAssistant } from '../account/StyleAssistant';

export function StylistChatbotDrawer() {
  const { pathname } = useLocation();
  const isStylistOpen = useUiStore((s) => s.isStylistOpen);
  const openStylist = useUiStore((s) => s.openStylist);
  const closeStylist = useUiStore((s) => s.closeStylist);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(
      (entries) => setFooterVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(footer);
    return () => obs.disconnect();
  }, [pathname]);

  const showFloatingLauncher = !isStylistOpen && pathname !== '/checkout' && !footerVisible;

  return (
    <>
      {showFloatingLauncher && (
        <button
          type="button"
          onClick={openStylist}
          aria-label="Open AI Stylist Chat"
          title="AI Style Chat"
          className="fixed bottom-16 md:bottom-6 right-4 md:right-5 z-30 group h-12 w-12 md:h-14 md:w-14 rounded-full bg-[#163A34] text-[#F6F3EC] border-2 border-[#C25E44] shadow-2xl grid place-items-center hover:bg-[#C25E44] hover:border-[#163A34] hover:scale-105 transition-all duration-300"
        >
          <svg
            viewBox="0 0 32 32"
            className="h-6 w-6 md:h-7 md:w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M16 9a2.5 2.5 0 1 1 2.2-3.7c.4.8-.3 1.7-1.2 2.2L16 8.2V11" />
            <path d="M16 11 5.5 18.2a1.6 1.6 0 0 0 .9 2.9h19.2a1.6 1.6 0 0 0 .9-2.9L16 11Z" />
            <path
              d="M25.5 4.5v4M23.5 6.5h4"
              stroke="#F2B5A3"
              strokeWidth="2"
            />
          </svg>
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#C25E44] text-[#F6F3EC] text-[9px] font-bold uppercase tracking-wider ring-2 ring-[#F6F3EC]"
          >
            AI
          </span>
        </button>
      )}

      <Drawer open={isStylistOpen} onClose={closeStylist} title="MADVIRA AI Stylist" side="right">
        <StyleAssistant />
      </Drawer>
    </>
  );
}
