import { useState } from 'react';
import { Expand } from 'lucide-react';
import { LightboxModal } from './LightboxModal';

interface StickyGalleryProps {
  images: string[];
  productName: string;
}

export function StickyGallery({ images, productName }: StickyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <div className="md:sticky md:top-24 space-y-3">
      <div className="relative aspect-[4/5] bg-[#EDE7DB] border border-[#163A34]/15 rounded-2xl overflow-hidden group">
        <img
          key={images[activeIndex]}
          src={images[activeIndex]}
          alt={`${productName} — image ${activeIndex + 1}`}
          onClick={() => setLightboxOpen(true)}
          className="h-full w-full object-cover cursor-zoom-in"
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-screen image zoom"
          className="absolute bottom-3 right-3 h-10 w-10 inline-flex items-center justify-center rounded-full bg-[#F6F3EC]/95 border border-[#163A34]/20 text-[#163A34] hover:border-[#C25E44] hover:text-[#C25E44] shadow-sm transition-colors"
        >
          <Expand className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-6 gap-2.5" role="list" aria-label="Product thumbnails">
        {images.map((src, idx) => (
          <button
            key={src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Select image ${idx + 1}`}
            aria-current={idx === activeIndex ? 'true' : undefined}
            className={`relative aspect-[4/5] bg-[#EDE7DB] overflow-hidden rounded-lg border-2 transition-colors ${
              idx === activeIndex ? 'border-[#C25E44]' : 'border-transparent hover:border-[#163A34]/30'
            }`}
          >
            <img
              src={src}
              alt=""
              className={`h-full w-full object-cover transition-opacity ${
                idx === activeIndex ? 'opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
              loading="lazy"
            />
          </button>
        ))}
      </div>

      <LightboxModal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={images}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        productName={productName}
      />
    </div>
  );
}
