import type { SizeChartRow } from '../types/product';

export const PROVISIONAL_POLICIES = {
  isProvisionalDemo: true,
  freeShippingThresholdInr: 999,
  flatShippingFeeInr: 99,
  returnWindowLabel: '7-Day Easy Returns & Exchange (Provisional Demo Policy)',
  paymentLabel: 'Prepaid Demo Checkout (No Real Payments Processed)',
  deliveryEstimateLabel: 'Estimated 4–5 Business Days (Provisional Demo Estimate)',
  supportEmail: 'support@madvira.com',
  whatsappDisplay: '+91 93811 62229',
  instagramHandle: '@madvira.official',
} as const;

export const DEMO_SIZE_CHART: SizeChartRow[] = [
  { size: 'S', chestIn: 42, lengthIn: 27.5, shoulderIn: 19.5 },
  { size: 'M', chestIn: 44, lengthIn: 28.5, shoulderIn: 20.5 },
  { size: 'L', chestIn: 46, lengthIn: 29.5, shoulderIn: 21.5 },
  { size: 'XL', chestIn: 48, lengthIn: 30.5, shoulderIn: 22.5 },
  { size: 'XXL', chestIn: 50, lengthIn: 31.5, shoulderIn: 23.5 },
];
