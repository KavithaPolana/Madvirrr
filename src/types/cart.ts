import type { GarmentSize } from './product';

export interface CartItem {
  productId: string;
  slug: string;
  categorySlug: string;
  name: string;
  size: GarmentSize;
  quantity: number;
  unitPrice: number;
  mrp: number;
  image: string;
}

export interface PromoState {
  code: string;
  discountPercent: number;
}
