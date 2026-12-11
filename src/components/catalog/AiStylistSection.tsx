import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { PRODUCTS } from '../../data/products';

const CATALOG_TAGS: Record<string, { tags: string[]; blurb: string }> = {
  'lunar-phoenix': {
    tags: ['bold', 'party', 'night', 'dark', 'statement'],
    blurb: 'Black base with glowing phoenix art. Made to stand out at night.',
  },
  'sunset-elephant': {
    tags: ['warm', 'summer', 'earthy', 'casual'],
    blurb: 'Off-white tee with warm sunset art. Easy and relaxed.',
  },
  'storm-rider': {
    tags: ['bold', 'energy', 'sporty', 'gym', 'active', 'street'],
    blurb: 'Red, high-energy graphic. The boldest active look in the drop.',
  },
  'eastern-beast-tee': {
    tags: ['calm', 'soft', 'minimal', 'everyday', 'college', 'beautiful'],
    blurb: 'Light grey tee with misty tiger art. Clean for daily wear.',
  },
};

const SYNONYMS: Array<[string[], string[]]> = [
  [['calm', 'peace', 'soft', 'quiet', 'relax', 'minimal', 'simple', 'clean', 'light'], ['calm', 'soft', 'minimal']],
  [['beautiful', 'pretty', 'elegant', 'aesthetic', 'nice'], ['beautiful']],
  [['everyday', 'daily', 'college', 'casual', 'office'], ['everyday', 'college', 'casual']],
  [['bold', 'loud', 'statement', 'party', 'club', 'night', 'festival', 'dark', 'black'], ['bold', 'party', 'night', 'dark', 'statement']],
  [['warm', 'summer', 'sunny', 'orange', 'earthy', 'vacation', 'travel'], ['warm', 'summer', 'earthy']],
  [['gym', 'workout', 'training', 'sports', 'fitness', 'run', 'energy'], ['gym', 'energy', 'sporty', 'active']],
  [['street', 'edgy', 'power'], ['street']],
];

const QUICK_CHIPS = [
  'Calm and beautiful',
  'Bold party look',
  'Gym wear',
  'Warm summer colours',
  'Hoodie for winter',
];

interface StylistPick {
  slug: string;
  reason: string;
}

function runOfflineMatcher(query: string): { note: string; picks: StylistPick[] } {
  const l = query.toLowerCase();
  const matchedTags = new Set<string>();
  for (const [words, tags] of SYNONYMS) {
    if (words.some((w) => l.includes(w))) {
      tags.forEach((t) => matchedTags.add(t));
    }
  }

  const scored = PRODUCTS.map((p) => {
    const meta = CATALOG_TAGS[p.slug];
    const score = meta ? meta.tags.filter((t) => matchedTags.has(t)).length : 0;
    return { p, score, blurb: meta?.blurb ?? p.specs.tagline };
  }).sort((a, b) => b.score - a.score);

  const hits = scored.filter((x) => x.score > 0).slice(0, 3);
  const gym = /gym|workout|fitness|training/.test(l);
  const otherColl = /hoodie|sweat|winter|cold|jacket|track|pant/.test(l);

  const note = gym
    ? 'Gym wear is coming soon (tap Notify me under Collections). Here are the closest oversized tees:'
    : otherColl
      ? 'That collection is coming soon. Here are the closest oversized tees:'
      : hits.length > 0
        ? `Here are our picks for “${query}”:`
        : 'No exact tag match, so here is the full 4-piece drop:';

  const list = hits.length > 0 ? hits : scored;
  return {
    note,
    picks: list.map((x) => ({ slug: x.p.slug, reason: x.blurb })),
  };
}

export function AiStylistSection() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ note: string; picks: StylistPick[] } | null>(null);

  const runStylist = async (text: string) => {
    const q = text.trim();
    if (!q) return;
    setLoading(true);
    try {
      const res = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      if (res.ok) {
        const data = (await res.json()) as { note?: string; picks?: StylistPick[] };
        if (Array.isArray(data.picks) && data.picks.length > 0) {
          setResult({ note: data.note || `Picks for “${q}”.`, picks: data.picks.slice(0, 3) });
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fallback cleanly to offline matcher
    }
    setResult(runOfflineMatcher(q));
    setLoading(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runStylist(query);
  };

  return (
    <section
      id="stylist"
      className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 text-[#141414]"
    >
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#B8924A]">
          <Sparkles className="h-3.5 w-3.5" /> AI Fashion Stylist
        </span>
        <h2 className="font-display text-2xl sm:text-3xl text-[#141414]">
          Tell us the vibe. We&apos;ll pick the tee.
        </h2>
        <p className="text-sm text-[#5C5954]">
          Describe the occasion or look (e.g. &ldquo;calm and beautiful&rdquo; or &ldquo;bold party look&rdquo;).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-wrap gap-2.5">
        <label htmlFor="stylist-query" className="sr-only">
          Describe what you want
        </label>
        <input
          id="stylist-query"
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Something calm and beautiful for every day"
          className="flex-1 min-w-[240px] h-11 rounded-lg border border-[var(--line)] bg-white text-[#141414] px-4 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-lg bg-[#141414] hover:bg-[#B8924A] text-white text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
        >
          {loading ? 'Styling...' : 'Find my style'}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mt-3.5">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setQuery(chip);
              void runStylist(chip);
            }}
            className="h-8 px-3.5 rounded-full border border-[var(--line)] bg-white text-[#141414] text-xs font-medium hover:border-[#141414] transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="mt-6" aria-live="polite">
        {result && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-white border border-[var(--line)] text-sm font-medium text-[#141414]">
              {result.note}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.picks.map((pick) => {
                const product = PRODUCTS.find((p) => p.slug === pick.slug);
                if (!product) return null;
                return (
                  <article
                    key={product.id}
                    className="bg-white rounded-xl p-3 border border-[var(--line)] flex gap-3 items-center"
                  >
                    <Link
                      to={`/product/${product.categorySlug}/${product.slug}`}
                      className="w-20 h-24 rounded-lg overflow-hidden bg-[var(--surface)] shrink-0"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-display text-sm font-bold text-[#141414] truncate">
                        <Link to={`/product/${product.categorySlug}/${product.slug}`} className="hover:text-[#B8924A]">
                          {product.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#5C5954] line-clamp-2">{pick.reason}</p>
                      <p className="text-xs font-semibold text-[#141414]">
                        Rs. {product.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
