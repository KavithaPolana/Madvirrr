interface PolicySection {
  id: string;
  heading: string;
  body: string;
}

const POLICIES: Record<
  'shipping' | 'returns' | 'privacy' | 'terms',
  { title: string; subtitle: string; sections: PolicySection[] }
> = {
  shipping: {
    title: 'Shipping & Delivery',
    subtitle: 'Provisional Demo Policy · Last Updated 27-02-2026',
    sections: [
      {
        id: 'processing',
        heading: '1. Order Processing',
        body: 'Orders in this demo are simulated. Under provisional shipping rules, orders are processed within 1–2 business days.',
      },
      {
        id: 'timelines',
        heading: '2. Estimated Delivery Windows',
        body: 'Provisional estimates: 3–5 business days for metro cities, 5–8 days for Tier 2–3 cities, and 7–10 days for remote locations.',
      },
      {
        id: 'rates',
        heading: '3. Shipping Rates (Rs. 999 Threshold)',
        body: 'Free shipping applies on orders above Rs. 999. Orders below Rs. 999 carry a provisional flat Rs. 99 shipping fee.',
      },
      {
        id: 'prepaid',
        heading: '4. Prepaid Only (No Cash on Delivery)',
        body: 'MADVIRA operates on a prepaid-only model. Cash on Delivery (COD) is not available. This local demo simulates prepaid checkout without charging real cards.',
      },
    ],
  },
  returns: {
    title: 'Returns & Exchange',
    subtitle: 'Provisional Demo Policy · Last Updated 27-02-2026',
    sections: [
      {
        id: 'window',
        heading: '1. 7-Day Easy Return & Exchange Window',
        body: 'Provisional demo policy: unworn, unwashed items with original tags may be requested for return or size exchange within 7 days of delivery.',
      },
      {
        id: 'damaged',
        heading: '2. Damaged or Incorrect Items',
        body: 'Report damaged or incorrect items within 24 hours of delivery with photos via Support & Contact.',
      },
      {
        id: 'refunds',
        heading: '3. Refund Timelines',
        body: 'Approved refunds are processed back to the original prepaid method within 5–7 business days (demo policy text).',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Local Demo Privacy Notice · DPDP Act 2023 Reference',
    sections: [
      {
        id: 'local-only',
        heading: '1. Local Demo Data Isolation',
        body: 'This local demo does not transmit passwords, addresses, payment details, or personal contacts to any production server.',
      },
      {
        id: 'camera',
        heading: '2. Virtual Trial Room Camera & Photo Privacy',
        body: 'Uploaded photos and Live Camera frames remain in browser memory and are never saved to your local Lookbook without explicit checkbox consent.',
      },
      {
        id: 'contact',
        heading: '3. Privacy Contact',
        body: 'For inquiries, reach support@madvira.com.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Provisional Demo Terms · Standardized 7-Day Return Alignment',
    sections: [
      {
        id: 'scope',
        heading: '1. Demo Storefront Scope',
        body: 'This application is a local prototype reproducing the MADVIRA storefront. No real commercial orders or payments occur here.',
      },
      {
        id: 'returns-align',
        heading: '2. Returns & Exchanges (7-Day Demo Alignment)',
        body: 'All demo policies are aligned to a provisional 7-day return and exchange window for consistency across product pages and checkout.',
      },
      {
        id: 'payment-terms',
        heading: '3. Prepaid Payment Model',
        body: 'MADVIRA accepts prepaid online payments only; Cash on Delivery (COD) is not supported.',
      },
    ],
  },
};

export function PolicyPage({ kind }: { kind: 'shipping' | 'returns' | 'privacy' | 'terms' }) {
  const doc = POLICIES[kind];

  return (
    <div className="bg-[var(--paper)] text-[var(--ink)] min-h-screen">
      <div className="max-w-[1040px] mx-auto px-5 md:px-10 py-12">
        <div className="border-b border-[#0F0F0F]/15 pb-6 mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A88B4A]">
            {doc.subtitle}
          </p>
          <h1 className="font-display text-4xl md:text-5xl uppercase tracking-[0.02em] leading-none">
            {doc.title}
          </h1>
        </div>

        {/* Key-Facts Summary Box */}
        <div className="bg-white border border-[#0F0F0F]/15 rounded-[2px] p-4 mb-10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium">
          <div>
            <span className="text-[#0F0F0F]/60 block uppercase tracking-wider text-[10px]">Payment</span>
            Prepaid only · No COD
          </div>
          <div>
            <span className="text-[#0F0F0F]/60 block uppercase tracking-wider text-[10px]">Shipping</span>
            Free above Rs. 999
          </div>
          <div>
            <span className="text-[#0F0F0F]/60 block uppercase tracking-wider text-[10px]">Exchanges</span>
            7-day window (demo)
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-10 items-start">
          <aside className="w-full md:w-[240px] shrink-0 md:sticky md:top-24 border border-[#0F0F0F]/15 bg-white rounded-[2px] p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em]">Table of Contents</p>
            <ul className="space-y-2 text-xs font-medium text-[#0F0F0F]/85">
              {doc.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="hover:text-[#A88B4A] underline-offset-4 hover:underline">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          <div className="flex-1 max-w-[68ch] space-y-8">
            {doc.sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 space-y-2">
                <h2 className="font-display text-2xl uppercase tracking-[0.02em] text-[#0F0F0F]">
                  {s.heading}
                </h2>
                <p className="text-[17px] leading-[1.7] text-[#0F0F0F]/85">{s.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
