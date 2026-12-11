import { useState, type FormEvent } from 'react';
import { useCatalogStore } from '../../store/useCatalogStore';
import { useUiStore } from '../../store/useUiStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function NotifyModal() {
  const notifyCategory = useUiStore((s) => s.notifyCategory);
  const closeNotifyModal = useUiStore((s) => s.closeNotifyModal);
  const pushToast = useUiStore((s) => s.pushToast);

  const waitlistCategories = useCatalogStore((s) => s.waitlistCategories);
  const joinWaitlist = useCatalogStore((s) => s.joinWaitlist);

  const [contact, setContact] = useState('');
  const [error, setError] = useState('');

  const alreadyJoined = notifyCategory ? waitlistCategories.includes(notifyCategory) : false;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!notifyCategory) return;
    const trimmed = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const isPhone = /^\d{10}$/.test(trimmed);
    if (!isEmail && !isPhone) {
      setError('Enter a valid email or 10-digit mobile number.');
      return;
    }
    setError('');
    joinWaitlist(notifyCategory);
    setContact('');
    pushToast(`Added to ${notifyCategory} demo drop waitlist.`, 'success');
    closeNotifyModal();
  };

  return (
    <Modal
      open={Boolean(notifyCategory)}
      onClose={closeNotifyModal}
      title={`Notify Me — ${notifyCategory ?? ''}`}
      maxWidthClass="max-w-md"
    >
      {alreadyJoined ? (
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            You are already on the local demo waitlist for <strong className="text-[var(--text)]">{notifyCategory}</strong>.
          </p>
          <Button size="sm" onClick={closeNotifyModal}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            <strong className="text-[var(--text)]">{notifyCategory}</strong> is currently marked <em>Coming Soon</em>. Join the
            demo drop list below (local demo only — no contact details are stored or sent to
            production).
          </p>
          <div>
            <label htmlFor="notify-contact" className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
              Email or 10-digit Mobile
            </label>
            <input
              id="notify-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email or 10-digit mobile"
              className="w-full h-11 px-3 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
            {error && (
              <p role="alert" className="text-[11px] text-[var(--error)] mt-1">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" size="sm" className="w-full">
            Notify Me
          </Button>
        </form>
      )}
    </Modal>
  );
}
