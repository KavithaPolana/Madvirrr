import type { VtonMode, VtonResult } from '../types/ai';
import { PRODUCTS } from '../data/products';

export interface VirtualTryOnAdapter {
  runSimulation: (params: {
    mode: VtonMode;
    productId: string;
    sourceDataUrl: string;
    garmentImageUrl?: string;
    garmentDescription?: string;
  }) => Promise<VtonResult>;
}

/**
 * Calls local AI proxy (/api/vton -> Replicate IDM-VTON or Free Hugging Face IDM-VTON).
 * Defaults to the front garment view (images[2]) rather than the back-print view (images[0]).
 */
export const mockVirtualTryOnService: VirtualTryOnAdapter = {
  async runSimulation({
    mode,
    productId,
    sourceDataUrl,
    garmentImageUrl,
    garmentDescription,
  }) {
    const start = performance.now();
    const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];
    const resolvedGarmentUrl = garmentImageUrl || product.images[2] || product.images[0];
    const resolvedDesc =
      garmentDescription ||
      `${product.colorName} oversized crew-neck cotton t-shirt with subtle chest branding`;

    try {
      const res = await fetch('/api/vton', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personImageDataUrl: sourceDataUrl,
          garmentImageUrl: resolvedGarmentUrl,
          productName: product.name,
          garmentDescription: resolvedDesc,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { resultUrl: string; provider: string };
        return {
          mode,
          productId: product.id,
          previewUrl: data.resultUrl,
          processingMs: Math.round(performance.now() - start),
          isSimulatedDemo: false,
          provider: data.provider,
        };
      }

      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        mode,
        productId: product.id,
        previewUrl: sourceDataUrl || resolvedGarmentUrl,
        processingMs: Math.round(performance.now() - start),
        isSimulatedDemo: true,
        notice:
          errData.error ||
          'Local AI proxy not configured. Run `npm run server` for live outfit conversion.',
      };
    } catch {
      return {
        mode,
        productId: product.id,
        previewUrl: sourceDataUrl || resolvedGarmentUrl,
        processingMs: Math.round(performance.now() - start),
        isSimulatedDemo: true,
        notice:
          'Local AI proxy offline. Start `npm run server` to enable live AI outfit conversion.',
      };
    }
  },
};
