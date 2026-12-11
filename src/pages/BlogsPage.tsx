import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PRODUCTS } from '../data/products';

const BLOG_POSTS = [
  {
    id: 'b-1',
    slug: 'heavyweight-260-gsm-streetwear',
    title: 'Why 260 GSM Combed Cotton Changes the Oversized Silhouette',
    excerpt:
      'Weight, drape, and collar recovery: what separates a structured drop-shoulder tee from flimsy blanks.',
    image: PRODUCTS[0].images[0],
    date: 'Drop 01 · Editorial',
    body: 'A heavyweight 260 GSM combed cotton jersey holds its own shoulder line rather than collapsing on the frame. Combined with a high-ribbed crew neck, the silhouette stays crisp wash after wash.',
  },
  {
    id: 'b-2',
    slug: 'lunar-phoenix-artwork-story',
    title: 'Behind the Graphic: Lunar Phoenix & Eastern Beast',
    excerpt:
      'Exploring high-contrast screen print ink layers and mythic streetwear iconography.',
    image: PRODUCTS[3].images[0],
    date: 'Studio Notes',
    body: 'Each MADVIRA graphic is engineered for deep tonal contrast against pitch-black and warm charcoal dye lots, balancing bold back prints with clean front chest restraint.',
  },
  {
    id: 'b-3',
    slug: 'styling-oversized-tees-india',
    title: 'How to Style Heavyweight Tees in Warm Indian Weather',
    excerpt:
      'Breathable 100% cotton weave paired with relaxed cargos, denim, and layered accessories.',
    image: PRODUCTS[1].images[0],
    date: 'Lookbook Guide',
    body: 'Combed long-staple cotton breathes naturally despite its 260 GSM structure. Pair with wide-leg trousers or relaxed shorts for effortless proportion.',
  },
];

export function BlogsPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const featured = BLOG_POSTS[0];
  const rest = BLOG_POSTS.slice(1);
  const activePost = BLOG_POSTS.find((p) => p.slug === selectedSlug);

  if (activePost) {
    return (
      <div className="bg-[var(--bg)] text-[var(--text)] min-h-[75vh]">
        <article className="max-w-[780px] mx-auto px-5 md:px-10 py-12 space-y-6">
          <button
            type="button"
            onClick={() => setSelectedSlug(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Journal
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            {activePost.date}
          </p>
          <h1 className="font-display text-4xl md:text-5xl uppercase tracking-[0.02em] leading-none">
            {activePost.title}
          </h1>
          <div className="aspect-[16/10] bg-[var(--surface)] border border-[var(--border)] rounded-[2px] overflow-hidden">
            <img src={activePost.image} alt={activePost.title} className="h-full w-full object-cover" />
          </div>
          <p className="text-[17px] leading-[1.7] text-[var(--text-muted)]">{activePost.body}</p>
        </article>
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg)] text-[var(--text)] min-h-[75vh]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 space-y-12">
        <div className="border-b border-[var(--border)] pb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            MADVIRA JOURNAL
          </p>
          <h1 className="font-display text-4xl md:text-5xl uppercase tracking-[0.02em] leading-none">
            EDITORIAL &amp; STUDIO NOTES
          </h1>
        </div>

        {/* 60vh Featured Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[var(--surface)] border border-[var(--border)] rounded-[2px] overflow-hidden min-h-[50vh] md:min-h-[60vh]">
          <div className="lg:col-span-7 bg-[var(--surface-2)] overflow-hidden">
            <img src={featured.image} alt={featured.title} className="h-full w-full object-cover" />
          </div>
          <div className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-center gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              Featured · {featured.date}
            </span>
            <h2 className="font-display text-3xl md:text-4xl uppercase tracking-[0.02em] leading-none">
              {featured.title}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{featured.excerpt}</p>
            <div>
              <button
                type="button"
                onClick={() => setSelectedSlug(featured.slug)}
                className="h-11 px-6 rounded-[2px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0F0F0F] text-xs font-semibold uppercase tracking-wider"
              >
                Read Article
              </button>
            </div>
          </div>
        </div>

        {/* 4:3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rest.map((post) => (
            <article
              key={post.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-[2px] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[var(--surface-2)] overflow-hidden">
                <img src={post.image} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    {post.date}
                  </p>
                  <h3 className="font-display text-2xl uppercase tracking-[0.02em] leading-tight">
                    {post.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">{post.excerpt}</p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(post.slug)}
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] hover:underline"
                  >
                    Read more →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link to="/shop" className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] hover:underline">
            Explore the 4-Piece Drop →
          </Link>
        </div>
      </div>
    </div>
  );
}
