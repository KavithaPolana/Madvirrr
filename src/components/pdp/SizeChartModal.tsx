import { useState } from 'react';
import { DEMO_SIZE_CHART } from '../../data/policies';
import { Modal } from '../ui/Modal';

interface SizeChartModalProps {
  open: boolean;
  onClose: () => void;
}

export function SizeChartModal({ open, onClose }: SizeChartModalProps) {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');
  const convert = (valIn: number) =>
    unit === 'in' ? valIn.toFixed(1) : (valIn * 2.54).toFixed(1);

  return (
    <Modal open={open} onClose={onClose} title="Size Guide (Provisional Demo Data)">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-3 text-xs">
          <p className="text-[var(--text-muted)]">
            <strong className="text-[var(--text)]">Provisional Demo Sizing:</strong> Measurements below are
            demo placeholders until official MADVIRA garment specs are confirmed.
          </p>
          <div className="inline-flex border border-[var(--border)] rounded-[2px] shrink-0" role="group" aria-label="Measurement unit">
            <button
              type="button"
              onClick={() => setUnit('in')}
              className={`px-3 py-1.5 text-[11px] font-semibold uppercase ${
                unit === 'in' ? 'bg-[var(--accent)] text-[#0F0F0F]' : 'bg-[var(--surface)] text-[var(--text)]'
              }`}
            >
              IN
            </button>
            <button
              type="button"
              onClick={() => setUnit('cm')}
              className={`px-3 py-1.5 text-[11px] font-semibold uppercase ${
                unit === 'cm' ? 'bg-[var(--accent)] text-[#0F0F0F]' : 'bg-[var(--surface)] text-[var(--text)]'
              }`}
            >
              CM
            </button>
          </div>
        </div>

        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] uppercase tracking-wider text-[10px] text-[var(--text-muted)]">
              <th className="py-2">Size</th>
              <th className="py-2">Chest ({unit})</th>
              <th className="py-2">Length ({unit})</th>
              <th className="py-2">Shoulder ({unit})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {DEMO_SIZE_CHART.map((row) => (
              <tr key={row.size}>
                <td className="py-2.5 font-semibold text-[var(--text)]">{row.size}</td>
                <td className="py-2.5 text-[var(--text-muted)]">{convert(row.chestIn)}</td>
                <td className="py-2.5 text-[var(--text-muted)]">{convert(row.lengthIn)}</td>
                <td className="py-2.5 text-[var(--text-muted)]">{convert(row.shoulderIn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
