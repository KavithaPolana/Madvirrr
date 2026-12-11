import { useEffect, useState } from 'react';
import { useUiStore } from '../../store/useUiStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const STORAGE_KEY = 'madvira-demo-cookies';

export function CookieModal() {
  const isCookieOpen = useUiStore((s) => s.isCookieOpen);
  const closeCookieModal = useUiStore((s) => s.closeCookieModal);
  const pushToast = useUiStore((s) => s.pushToast);

  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { analytics?: boolean; marketing?: boolean };
        if (typeof parsed.analytics === 'boolean') setAnalytics(parsed.analytics);
        if (typeof parsed.marketing === 'boolean') setMarketing(parsed.marketing);
      }
    } catch {
      // Ignore malformed localStorage
    }
  }, [isCookieOpen]);

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics, marketing }));
    pushToast('Demo cookie preferences saved.', 'success');
    closeCookieModal();
  };

  return (
    <Modal open={isCookieOpen} onClose={closeCookieModal} title="Cookie Settings (Demo)" maxWidthClass="max-w-md">
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div>
            <p className="font-semibold uppercase">Strictly Necessary</p>
            <p className="text-[var(--text-muted)]">Required for local demo cart and navigation state.</p>
          </div>
          <span className="text-[10px] font-semibold uppercase text-[var(--accent)]">Always On</span>
        </div>

        <label className="flex items-center justify-between border-b border-[var(--border)] pb-3 cursor-pointer">
          <div>
            <p className="font-semibold uppercase">Analytics Cookies (Demo)</p>
            <p className="text-[var(--text-muted)]">Simulated preference toggle (no live GTM/GA4 active).</p>
          </div>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <label className="flex items-center justify-between border-b border-[var(--border)] pb-3 cursor-pointer">
          <div>
            <p className="font-semibold uppercase">Marketing Cookies (Demo)</p>
            <p className="text-[var(--text-muted)]">Simulated preference toggle (no Meta Pixel active).</p>
          </div>
          <input
            type="checkbox"
            checked={marketing}
            onChange={(e) => setMarketing(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <Button size="sm" className="w-full" onClick={handleSave}>
          Save My Choices
        </Button>
      </div>
    </Modal>
  );
}
