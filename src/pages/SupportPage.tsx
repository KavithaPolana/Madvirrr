import { useState, type FormEvent } from 'react';
import { Button } from '../components/ui/Button';
import { useUiStore } from '../store/useUiStore';

export function SupportPage() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      setError('Please enter your name, a valid email address, and your message.');
      return;
    }
    setError('');
    setName('');
    setEmail('');
    setMessage('');
    pushToast('Thanks! (Demo form: not connected to a backend yet.)', 'success');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-10 space-y-8">
      <div className="border-l-4 border-[#C25E44] pl-5">
        <h1 className="font-display text-[clamp(36px,5vw,60px)] leading-none tracking-[-0.035em]">
          CONTACT &amp; SUPPORT
        </h1>
        <p className="text-[var(--muted)] mt-2 text-[18px]">We&apos;re here to help.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[var(--surface)] rounded-[28px] p-7 space-y-3">
          <h2 className="font-display text-2xl">WhatsApp</h2>
          <p className="text-[16px] text-[var(--muted)]">
            Quick help with orders and sizes. +91 93811 62229
          </p>
          <a
            href="https://wa.me/919381162229"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#163A34] hover:bg-[#C25E44] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Chat on WhatsApp
          </a>
        </div>

        <div className="bg-[var(--surface)] rounded-[28px] p-7 space-y-3">
          <h2 className="font-display text-2xl">Email</h2>
          <p className="text-[16px] text-[var(--muted)]">support@madvira.com</p>
          <a
            href="mailto:support@madvira.com"
            className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#163A34] hover:bg-[#C25E44] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Send an email
          </a>
        </div>

        <div className="bg-[var(--surface)] rounded-[28px] p-7 space-y-3">
          <h2 className="font-display text-2xl">Instagram</h2>
          <p className="text-[16px] text-[var(--muted)]">
            @madvira.official for styling and collaborations.
          </p>
          <a
            href="https://instagram.com/madvira.official"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#163A34] hover:bg-[#C25E44] text-[#F6F3EC] text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Open Instagram
          </a>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-[var(--surface)] rounded-[28px] p-7 max-w-[760px] space-y-4"
      >
        <h2 className="font-display text-2xl">Send us a message</h2>
        <div>
          <label htmlFor="sup-name" className="block text-[15px] font-semibold mb-1.5">
            Your name
          </label>
          <input
            id="sup-name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-[16px] border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] px-4 py-3 text-[17px]"
          />
        </div>
        <div>
          <label htmlFor="sup-email" className="block text-[15px] font-semibold mb-1.5">
            Email address
          </label>
          <input
            id="sup-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-[16px] border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] px-4 py-3 text-[17px]"
          />
        </div>
        <div>
          <label htmlFor="sup-msg" className="block text-[15px] font-semibold mb-1.5">
            Message
          </label>
          <textarea
            id="sup-msg"
            name="message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-[16px] border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] px-4 py-3 text-[17px]"
          />
        </div>
        {error && <p className="text-sm text-[var(--red)] font-semibold">{error}</p>}
        <Button type="submit">Send message</Button>
        <p className="text-[14px] text-[var(--muted)]">We reply within 4 hours.</p>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-[var(--surface)] rounded-[28px] p-6">
          <h3 className="font-display text-[22px]">Free shipping</h3>
          <p className="text-[16px] text-[var(--muted)] mt-1">On every order.</p>
        </div>
        <div className="bg-[var(--surface)] rounded-[28px] p-6">
          <h3 className="font-display text-[22px]">Prepaid orders only</h3>
          <p className="text-[16px] text-[var(--muted)] mt-1">
            Cash on Delivery is not available.
          </p>
        </div>
        <div className="bg-[var(--surface)] rounded-[28px] p-6">
          <h3 className="font-display text-[22px]">Easy returns</h3>
          <p className="text-[16px] text-[var(--muted)] mt-1">[Add the return window.]</p>
        </div>
      </div>
    </div>
  );
}
