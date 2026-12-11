import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

type AuthView = 'login' | 'register' | 'forgot';
type AuthTab = 'email' | 'phone';

export function AuthModal() {
  const isAuthOpen = useUiStore((s) => s.isAuthOpen);
  const closeAuth = useUiStore((s) => s.closeAuth);
  const pushToast = useUiStore((s) => s.pushToast);
  const loginDemoUser = useAuthStore((s) => s.loginDemoUser);

  const [tab, setTab] = useState<AuthTab>('email');
  const [view, setView] = useState<AuthView>('login');
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (view === 'forgot') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Enter a valid email address for demo recovery.');
        return;
      }
      pushToast('Demo recovery instructions simulated (no email sent).', 'info');
      setView('login');
      return;
    }

    if (tab === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Demo password must be at least 6 characters.');
        return;
      }
    } else {
      if (!/^\d{10}$/.test(phone.trim())) {
        setError('Enter a valid 10-digit mobile number.');
        return;
      }
    }

    if (view === 'register') {
      if (!name.trim()) {
        setError('Full name is required.');
        return;
      }
      if (!acceptTerms) {
        setError('Please accept the demo Terms & Conditions.');
        return;
      }
    }

    loginDemoUser(name.trim() || 'Madvira Demo User', email.trim() || 'demo@madvira.local');
    setPassword('');
    pushToast('Signed into local demo account.', 'success');
    closeAuth();
  };

  return (
    <Modal open={isAuthOpen} onClose={closeAuth} title="MADVIRA Account" maxWidthClass="max-w-[440px]">
      <div className="space-y-4 text-xs">
        <div className="text-center space-y-1">
          <img
            src="/logo.png"
            alt="Madvira logo"
            className="h-14 w-14 rounded-full object-cover mx-auto border-2 border-[#C25E44]"
          />
          <p className="font-display text-2xl text-[#163A34]">
            {view === 'register'
              ? 'Create your account'
              : view === 'forgot'
                ? 'Reset password'
                : 'Welcome back'}
          </p>
        </div>

        <div className="bg-[#EDE7DB] border border-[#163A34]/15 rounded-xl p-3.5 space-y-1">
          <p className="text-[13px] font-semibold text-[#163A34]">
            Unlock 20% off your first order with code <span className="text-[#C25E44]">FIRST20</span>.
          </p>
          <p className="text-[11px] text-[#4E5B56]">
            Save your wishlist, track orders, and access your AI Style Assistant.
          </p>
        </div>

        {view !== 'forgot' && (
          <div className="grid grid-cols-2 border border-[#163A34]/20 rounded-lg overflow-hidden" role="tablist" aria-label="Account mode">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'login'}
              onClick={() => {
                setView('login');
                setError('');
              }}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                view === 'login' ? 'bg-[#163A34] text-[#F6F3EC]' : 'bg-[#F6F3EC] text-[#163A34]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'register'}
              onClick={() => {
                setView('register');
                setError('');
              }}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                view === 'register' ? 'bg-[#163A34] text-[#F6F3EC]' : 'bg-[#F6F3EC] text-[#163A34]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {view !== 'forgot' && (
          <div className="grid grid-cols-2 border border-[#163A34]/15 rounded-lg overflow-hidden" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'email'}
              onClick={() => setTab('email')}
              className={`py-2 font-semibold uppercase tracking-wider transition-colors ${
                tab === 'email'
                  ? 'bg-[#C25E44] text-white'
                  : 'bg-[#F6F3EC] text-[#4E5B56]'
              }`}
            >
              Email
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'phone'}
              onClick={() => setTab('phone')}
              className={`py-2 font-semibold uppercase tracking-wider transition-colors ${
                tab === 'phone'
                  ? 'bg-[#C25E44] text-white'
                  : 'bg-[#F6F3EC] text-[#4E5B56]'
              }`}
            >
              Phone
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          {view === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full h-11 px-3 rounded-lg bg-[#F6F3EC] border border-[#163A34]/20 text-[#163A34] focus:outline-none focus:border-[#C25E44]"
              />
            </div>
          )}

          {tab === 'email' || view === 'forgot' ? (
            <div>
              <label htmlFor="auth-email" className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-[#163A34]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full h-11 px-3 rounded-lg bg-[#F6F3EC] border border-[#163A34]/20 text-[#163A34] focus:outline-none focus:border-[#C25E44]"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="auth-phone" className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-[#163A34]">
                10-Digit Mobile
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full h-11 px-3 rounded-lg bg-[#F6F3EC] border border-[#163A34]/20 text-[#163A34] focus:outline-none focus:border-[#C25E44]"
              />
            </div>
          )}

          {view !== 'forgot' && tab === 'email' && (
            <div>
              <label htmlFor="auth-password" className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-[#163A34]">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 px-3 pr-10 rounded-lg bg-[#F6F3EC] border border-[#163A34]/20 text-[#163A34] focus:outline-none focus:border-[#C25E44]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {view === 'register' && (
            <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[var(--text-muted)]">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <span>I accept the MADVIRA Terms &amp; Privacy Policy.</span>
            </label>
          )}

          {error && <p className="text-[11px] font-semibold text-[#B93829]">{error}</p>}

          <Button type="submit" className="w-full rounded-lg">
            {view === 'login' ? 'Sign In' : view === 'register' ? 'Create Account' : 'Send Reset Link'}
          </Button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-[#4E5B56]">
          {view === 'login' ? (
            <>
              <button type="button" onClick={() => setView('register')} className="hover:text-[#C25E44]">
                New here? Create account
              </button>
              <button type="button" onClick={() => setView('forgot')} className="hover:text-[#C25E44]">
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setView('login')} className="hover:text-[#C25E44]">
              Back to Sign In
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-[#163A34]/15">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full rounded-lg"
            onClick={() => {
              loginDemoUser('Madvira Member', 'member@madvira.local');
              pushToast('Signed in to your MADVIRA account.', 'success');
              closeAuth();
            }}
          >
            Quick 1-Click Member Sign-In
          </Button>
        </div>
      </div>
    </Modal>
  );
}
