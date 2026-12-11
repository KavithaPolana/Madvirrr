import type { StylistRecommendation } from '../types/ai';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';

export interface StylistAdapter {
  getRecommendations: (prompt: string) => Promise<StylistRecommendation[]>;
}

export interface StylistAnalysis {
  message: string;
  comingSoonCategory?: string;
  outOfCollection?: boolean;
  recommendations: StylistRecommendation[];
}

const COMING_SOON_PATTERNS: Array<{ category: string; pattern: RegExp }> = [
  { category: 'GYM WEAR', pattern: /\b(gym|gym\s*wear|workout|fitness|training|activewear|sportswear)\b/i },
  { category: 'HOODIES', pattern: /\b(hoodie|hoodies|pullover|pullovers)\b/i },
  { category: 'JACKETS', pattern: /\b(jacket|jackets|outerwear|coat|coats|blazer|blazers)\b/i },
  { category: 'SWEATWEAR', pattern: /\b(sweatwear|sweatshirt|sweatshirts|sweater|sweaters|knitwear|winter)\b/i },
  { category: 'POLOS', pattern: /\b(polo|polos|collar\s*tee|collar\s*tees)\b/i },
  { category: 'CARGOS', pattern: /\b(cargo|cargos|cargo\s*pants)\b/i },
  { category: 'JEANS', pattern: /\b(jeans|denim)\b/i },
  { category: 'TRACKS', pattern: /\b(track|tracks|track\s*pants?|joggers|trousers?|pants?|bottoms?)\b/i },
  { category: 'SHIRTS', pattern: /\b(shirts?|formal|button-down|oxford)\b/i },
];

function isCategoryInStock(categoryName: string): boolean {
  const cat = CATEGORIES.find((c) => c.name === categoryName);
  if (!cat || cat.status !== 'active') return false;
  return PRODUCTS.some((p) => p.categorySlug === cat.slug);
}

function getDeterministicRecommendations(prompt: string): StylistRecommendation[] {
  const q = prompt.toLowerCase();
  const recommendations: StylistRecommendation[] = [];

  const lunarPhoenix = PRODUCTS[0];
  const sunsetElephant = PRODUCTS[1];
  const stormRider = PRODUCTS[2];
  const easternBeast = PRODUCTS[3];

  if (q.includes('regular') || q.includes('everyday') || q.includes('daily') || q.includes('college') || q.includes('casual')) {
    return [
      {
        productId: easternBeast.id,
        reason: `Clean daily pick: "${easternBeast.name}" (₹${easternBeast.price.toLocaleString('en-IN')}) — calm light-grey graphic for college or everyday wear.`,
        pairingTip: 'Pair with straight-fit jeans or chinos.',
        occasion: 'Regular / Everyday Wear',
      },
      {
        productId: sunsetElephant.id,
        reason: `Relaxed daytime pick: "${sunsetElephant.name}" (₹${sunsetElephant.price.toLocaleString('en-IN')}) — warm off-white oversized drape.`,
        pairingTip: 'Pair with beige cargos or light-wash denim.',
        occasion: 'Regular / Daytime Wear',
      },
      {
        productId: lunarPhoenix.id,
        reason: `Classic black staple: "${lunarPhoenix.name}" (₹${lunarPhoenix.price.toLocaleString('en-IN')}) — versatile dark tee that works day to night.`,
        pairingTip: 'Pair with charcoal trousers or joggers.',
        occasion: 'Regular / All-Day Wear',
      },
    ];
  }

  if (q.includes('black') || q.includes('night') || q.includes('party') || q.includes('rebirth')) {
    recommendations.push({
      productId: lunarPhoenix.id,
      reason: `Matched "${lunarPhoenix.name}" (₹${lunarPhoenix.price.toLocaleString('en-IN')}) — black colorway suits evening streetwear.`,
      pairingTip: 'Pair with charcoal cargos and clean sneakers.',
      occasion: 'Night Out / Streetwear',
    });
  }

  if (q.includes('white') || q.includes('light') || q.includes('day') || q.includes('travel') || q.includes('summer')) {
    recommendations.push({
      productId: sunsetElephant.id,
      reason: `Matched "${sunsetElephant.name}" (₹${sunsetElephant.price.toLocaleString('en-IN')}) — off-white tone works well for daytime/travel.`,
      pairingTip: 'Pair with relaxed beige chinos or light-wash denim.',
      occasion: 'Daytime / Travel',
    });
  }

  if (q.includes('red') || q.includes('bold') || q.includes('statement') || q.includes('energy')) {
    recommendations.push({
      productId: stormRider.id,
      reason: `Matched "${stormRider.name}" (₹${stormRider.price.toLocaleString('en-IN')}) — red statement piece (★ ${stormRider.rating}).`,
      pairingTip: 'Keep bottoms neutral to let the red pop.',
      occasion: 'Statement Streetwear',
    });
  }

  if (q.includes('grey') || q.includes('gray')) {
    recommendations.push({
      productId: easternBeast.id,
      reason: `Matched "${easternBeast.name}" (₹${easternBeast.price.toLocaleString('en-IN')}) — light grey versatile daily tee.`,
      pairingTip: 'Wear solo with straight-fit dark jeans.',
      occasion: 'Everyday Casual',
    });
  }

  if (recommendations.length === 0) {
    recommendations.push(
      {
        productId: stormRider.id,
        reason: `Top-rated in stock: "${stormRider.name}" (★ ${stormRider.rating}, ₹${stormRider.price.toLocaleString('en-IN')}).`,
        pairingTip: 'Balance bold graphics with monochrome trousers.',
        occasion: 'Statement Streetwear',
      },
      {
        productId: lunarPhoenix.id,
        reason: `Bestselling dark essential: "${lunarPhoenix.name}" (★ ${lunarPhoenix.rating}, ₹${lunarPhoenix.price.toLocaleString('en-IN')}).`,
        pairingTip: 'Works effortlessly with black cargos or relaxed denim.',
        occasion: 'Evening / Everyday',
      }
    );
  }

  return recommendations.slice(0, 3);
}

const OUT_OF_COLLECTION_PATTERN =
  /\b(marriage|wedding|bridal|groom|bride|dress|dresses|gown|lehenga|saree|sari|kurti|kurta|sherwani|suit|suits|tuxedo|ethnic|traditional|festive|shining|sequin|shoes|sneakers|footwear|cap|shorts|skirt)\b/i;

export async function analyzeStylistQuery(prompt: string): Promise<StylistAnalysis> {
  const cleaned = prompt.trim();
  // Check if customer specifically asked for an unavailable / Coming Soon category (not t-shirts)
  const isAskingForTee = /\b(t-?shirts?|tees?)\b/i.test(cleaned);
  const soonMatch = !isAskingForTee
    ? COMING_SOON_PATTERNS.find((entry) => entry.pattern.test(cleaned))
    : undefined;

  if (soonMatch && !isCategoryInStock(soonMatch.category)) {
    return {
      comingSoonCategory: soonMatch.category,
      message: `${soonMatch.category} is currently OUT OF STOCK (Coming Soon). We will update you as soon as stock arrives. Right now, only Oversized T-Shirts are available in stock.`,
      recommendations: [
        {
          productId: PRODUCTS[2].id,
          reason: `In-Stock Alternative (Oversized T-Shirts): "${PRODUCTS[2].name}" — 260 GSM oversized fit.`,
          pairingTip: 'Available now in sizes S–XXL.',
          occasion: 'Available Alternative · T-Shirts',
        },
        {
          productId: PRODUCTS[3].id,
          reason: `In-Stock Alternative (Oversized T-Shirts): "${PRODUCTS[3].name}" — breathable 260 GSM cotton.`,
          pairingTip: 'Available now in sizes S–XXL.',
          occasion: 'Available Alternative · T-Shirts',
        },
      ],
    };
  }

  if (!isAskingForTee && OUT_OF_COLLECTION_PATTERN.test(cleaned)) {
    return {
      outOfCollection: true,
      message:
        `We do not carry "${cleaned}" (wedding/marriage dresses, ethnic wear, footwear, or accessories) in MADVIRA's collection. MADVIRA currently stocks 260 GSM Oversized Graphic T-Shirts, with Shirts, Polos, Hoodies, Jackets, Cargos, Jeans, Sweatwear, Tracks & Gym Wear coming soon.`,
      recommendations: getDeterministicRecommendations('regular'),
    };
  }

  const isRegularWear = /\b(regular|everyday|daily|college|casual)\b/i.test(cleaned);
  const recommendations = await mockStylistService.getRecommendations(cleaned);

  if (isRegularWear) {
    return {
      message:
        'For regular wear, MADVIRA offers Oversized T-Shirts (In Stock Now), plus Shirts & Polos (Coming Soon). Here are 3 in-stock tees to choose from:',
      recommendations: getDeterministicRecommendations('regular'),
    };
  }

  return {
    message: `Demo-Generated Stylist Recommendation based on "${cleaned}" (currently in-stock Oversized T-Shirts):`,
    recommendations,
  };
}

/**
 * Calls free-tier Gemini 2.5 Flash via /api/stylist when available,
 * falling back cleanly to deterministic catalog-grounded rules.
 */
export const mockStylistService: StylistAdapter = {
  async getRecommendations(prompt) {
    try {
      const res = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      if (res.ok) {
        const data = (await res.json()) as { recommendations?: StylistRecommendation[] };
        if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
          const validIds = new Set(PRODUCTS.map((p) => p.id));
          const grounded = data.recommendations.filter((r) => validIds.has(r.productId));
          if (grounded.length > 0) return grounded.slice(0, 3);
        }
      }
    } catch {
      // Fall back cleanly to deterministic local stylist
    }
    return getDeterministicRecommendations(prompt);
  },
};
