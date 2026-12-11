import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

interface LightboxModalProps {
  open: boolean;
  onClose: () => void;
  images: string[];
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
  productName: string;
}

export function LightboxModal({
  open,
  onClose,
  images,
  activeIndex,
  onChangeIndex,
  productName,
}: LightboxModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!open) {
      setZoomed(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length);
      else if (e.key === 'ArrowLeft')
        onChangeIndex((activeIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, activeIndex, images.length, onClose, onChangeIndex]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} image gallery lightbox`}
      className="fixed inset-0 z-[70] bg-black/95 text-white flex flex-col justify-between p-4 md:p-8"
      onClick={onClose}
    >
      <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
        <span className="text-xs font-bold uppercase tracking-[0.16em]">
          {productName} · {activeIndex + 1} / {images.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center overflow-auto my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
          aria-label="Previous image"
          className="absolute left-2 md:left-4 z-10 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-black/60 hover:bg-black border border-white/20"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <img
          src={images[activeIndex]}
          alt={`${productName} view ${activeIndex + 1}`}
          onClick={() => setZoomed((z) => !z)}
          className={`max-h-[75vh] object-contain transition-transform duration-300 cursor-zoom-in ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
          }`}
        />

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
          aria-label="Next image"
          className="absolute right-2 md:right-4 z-10 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-black/60 hover:bg-black border border-white/20"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
