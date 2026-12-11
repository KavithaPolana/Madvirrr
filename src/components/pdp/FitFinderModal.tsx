import { useState } from 'react';
import type { GarmentSize } from '../../types/product';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface FitFinderModalProps {
  open: boolean;
  onClose: () => void;
  onSelectSize: (size: GarmentSize) => void;
}

export function FitFinderModal({ open, onClose, onSelectSize }: FitFinderModalProps) {
  const [heightCm, setHeightCm] = useState(174);
  const [fitPref, setFitPref] = useState<'snug' | 'regular' | 'oversized'>('oversized');

  const computeDemoSize = (): GarmentSize => {
    let idx = 2;
    if (heightCm < 165) idx = 0;
    else if (heightCm < 173) idx = 1;
    else if (heightCm < 181) idx = 2;
    else if (heightCm < 188) idx = 3;
    else idx = 4;

    if (fitPref === 'snug' && idx > 0) idx -= 1;
    if (fitPref === 'oversized' && idx < 4) idx += 1;
    return (['S', 'M', 'L', 'XL', 'XXL'] as const)[idx];
  };

  const recommended = computeDemoSize();

  return (
    <Modal open={open} onClose={onClose} title="Fit Finder (Demo Guidance)" maxWidthClass="max-w-md">
      <div className="space-y-5 text-xs">
        <p className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[2px] p-3 text-[var(--text-muted)]">
          <strong className="text-[var(--text)]">Demo Fit Guidance:</strong> Recommendations are simulated
          demo rules and not official MADVIRA sizing advice.
        </p>

        <div className="space-y-2">
          <label htmlFor="fit-height" className="block font-semibold uppercase tracking-wider">
            Height: {heightCm} cm
          </label>
          <input
            id="fit-height"
            type="range"
            min={152}
            max={198}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="space-y-2">
          <p className="font-semibold uppercase tracking-wider">Preferred Drape</p>
          <div className="grid grid-cols-3 gap-2">
            {(['snug', 'regular', 'oversized'] as const).map((pref) => (
              <button
                key={pref}
                type="button"
                onClick={() => setFitPref(pref)}
                className={`h-10 uppercase font-semibold border rounded-[2px] transition-colors ${
                  fitPref === pref
                    ? 'bg-[var(--accent)] text-[#0F0F0F] border-[var(--accent)]'
                    : 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)]'
                }`}
              >
                {pref}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
              Suggested Demo Size
            </p>
            <p className="font-display text-3xl text-[var(--accent)]">{recommended}</p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              onSelectSize(recommended);
              onClose();
            }}
          >
            Apply Size {recommended}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
