import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useUiStore } from '../../store/useUiStore';

export function Footer() {
  const openCookieModal = useUiStore((s) => s.openCookieModal);
  const pushToast = useUiStore((s) => s.pushToast);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      pushToast('Please enter a valid email address.', 'error');
      return;
    }
    setError('');
    setEmail('');
    pushToast('Subscribed to MADVIRA updates (demo).', 'success');
  };

  return (
    <footer className="mt-20 bg-[#163A34] text-[#F6F3EC] pt-14 pb-10">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-10">
          {/* Left: Policies & support */}
          <div className="flex flex-col gap-2 text-sm text-[#D7E2DE] max-md:items-center max-md:text-center">
            <b className="text-[#F2B5A3] text-xs font-semibold uppercase tracking-[0.14em] mb-1">
              Policies &amp; support
            </b>
            <Link to="/privacy" className="hover:text-[#F6F3EC]">Privacy policy</Link>
            <Link to="/terms" className="hover:text-[#F6F3EC]">Terms &amp; conditions</Link>
            <Link to="/shipping" className="hover:text-[#F6F3EC]">Shipping &amp; delivery</Link>
            <Link to="/returns-exchange" className="hover:text-[#F6F3EC]">Returns &amp; exchange</Link>
            <Link to="/contact" className="hover:text-[#F6F3EC]">Contact us</Link>
            <button
              type="button"
              onClick={openCookieModal}
              className="text-left hover:text-[#F6F3EC] max-md:text-center"
            >
              Cookie settings
            </button>
          </div>

          {/* Centre: Rotating Badge + Logo */}
          <div className="relative w-[148px] h-[148px] mx-auto max-md:order-first">
            <svg
              className="animate-spin-40s w-full h-full text-[#D7E2DE]"
              viewBox="0 0 200 200"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="mv-footer-ring"
                  d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"
                />
              </defs>
              <text
                fontFamily="Inter, sans-serif"
                fontWeight="600"
                fontSize="11"
                fill="currentColor"
              >
                <textPath href="#mv-footer-ring" textLength="480" lengthAdjust="spacing">
                  BE BOLD • BE MAD • BE YOU • BE BOLD •
                </textPath>
              </text>
            </svg>
            <img
              src="/logo.png"
              alt="Madvira logo"
              className="absolute inset-0 m-auto w-[72px] h-[72px] rounded-full object-cover border-2 border-[#C25E44]"
            />
          </div>

          {/* Right: Quick links */}
          <div className="flex flex-col gap-2 text-sm text-[#D7E2DE] md:items-end md:text-right max-md:items-center max-md:text-center">
            <b className="text-[#F2B5A3] text-xs font-semibold uppercase tracking-[0.14em] mb-1">
              Quick links
            </b>
            <Link to="/about" className="hover:text-[#F6F3EC]">About us</Link>
            <Link to="/blogs" className="hover:text-[#F6F3EC]">Blogs</Link>
            <Link to="/reviews" className="hover:text-[#F6F3EC]">Reviews</Link>
            <Link to="/contact" className="hover:text-[#F6F3EC]">Help</Link>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-10 pt-6 border-t border-[#26524B] flex flex-wrap items-center justify-between gap-5 text-xs text-[#C4D4CE] max-md:justify-center max-md:text-center">
          <div>
            <b className="text-[#F6F3EC] block mb-1.5">Follow us</b>
            <div className="flex flex-wrap gap-4 max-md:justify-center">
              <a href="https://wa.me/919381162229" target="_blank" rel="noreferrer" className="hover:text-[#F2B5A3]">
                WhatsApp
              </a>
              <a href="https://instagram.com/madvira.official" target="_blank" rel="noreferrer" className="hover:text-[#F2B5A3]">
                Instagram
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-[#F2B5A3]">
                YouTube
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-[#F2B5A3]">
                Facebook
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-[#F2B5A3]">
                X
              </a>
            </div>
          </div>

          <span>© 2026 MadVira. All rights reserved.</span>

          <form onSubmit={handleJoin} noValidate className="flex flex-col gap-1.5">
            <div className="flex gap-2">
              <label htmlFor="footer-nl-email" className="sr-only">
                Email for newsletter
              </label>
              <input
                id="footer-nl-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER YOUR EMAIL"
                className="h-9 rounded-lg border border-[#2C5E55] bg-[#102B26] text-[#F6F3EC] placeholder:text-[#9BB0A9] px-3 text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#C25E44] text-[#F6F3EC] font-semibold text-xs hover:bg-[#AD4F37]"
              >
                Join
              </button>
            </div>
            {error && (
              <p role="alert" className="text-xs text-[#F2B5A3]">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>
    </footer>
  );
}
