export type VtonMode = 'upload' | 'camera';

export type VtonStatus =
  | 'idle'
  | 'permission_prompt'
  | 'permission_denied'
  | 'capturing'
  | 'processing'
  | 'ready'
  | 'error';

export interface VtonResult {
  mode: VtonMode;
  productId: string;
  previewUrl: string;
  processingMs: number;
  isSimulatedDemo: boolean;
  provider?: string;
  notice?: string;
}

export interface StylistRecommendation {
  productId: string;
  reason: string;
  pairingTip: string;
  occasion: string;
}
