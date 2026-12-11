import { useState, type FormEvent } from 'react';

export function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9]\d{5}$/.test(cleaned)) {
      setError('Enter a valid 6-digit Indian pincode.');
      setResult('');
      return;
    }
    setError('');
    const firstDigit = Number(cleaned[0]);
    const eta = firstDigit <= 4 ? '3–5 business days' : '5–7 business days';
    setResult(
      `Demo Simulation: Serviceable for ${cleaned}. Provisional ETA: ${eta} (Prepaid Demo Only).`
    );
  };

  return (
    <div className="space-y-2 pt-2">
      <form onSubmit={handleCheck} noValidate className="flex gap-2">
        <label htmlFor="pdp-pincode" className="sr-only">
          6-digit delivery pincode
        </label>
        <input
          id="pdp-pincode"
          name="pincode"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
          placeholder="ENTER 6-DIGIT PINCODE (DEMO)"
          className="flex-1 h-10 rounded-[2px] bg-[var(--surface-2)] border border-[var(--border)] px-3 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] tracking-wider focus:outline-none focus:border-[var(--accent)]"
        />
        <button
          type="submit"
          className="h-10 px-4 rounded-[2px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0F0F0F] text-[11px] font-semibold uppercase tracking-wider transition-colors"
        >
          Check
        </button>
      </form>
      {error && (
        <p className="text-[11px] text-[var(--error)]" role="alert">
          {error}
        </p>
      )}
      {result && <p className="text-[11px] text-[var(--text-muted)]">{result}</p>}
    </div>
  );
}
