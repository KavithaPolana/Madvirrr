export type GarmentSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductSpecs {
  tagline: string;
  fabricLabel: string;
  fitLabel: string;
  neckLabel: string;
  sleeveLabel: string;
  patternLabel: string;
  isProvisionalDemo: true;
}

export interface Product {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  price: number;
  mrp: number;
  discountPercent: number;
  sizes: GarmentSize[];
  images: string[];
  colorName: string;
  artworkStory: string;
  rating: number;
  reviewCount: number;
  specs: ProductSpecs;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  status: 'active' | 'coming_soon';
  image?: string;
}

export interface SizeChartRow {
  size: GarmentSize;
  chestIn: number;
  lengthIn: number;
  shoulderIn: number;
}
