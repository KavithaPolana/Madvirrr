const PHRASES = [
  'MADVIRA · BE BOLD · BE MAD · BE YOU',
  '260 GSM COMBED COTTON · DROP 01',
  'MADVIRA · BE BOLD · BE MAD · BE YOU',
  'PREPAID EXPRESS SHIPPING ACROSS INDIA',
];

export function MarqueeStrip() {
  return (
    <div className="group w-full overflow-hidden bg-[#163A34] text-[#F6F3EC] py-3 border-y border-[#26524B]">
      <div className="animate-marquee font-display text-lg sm:text-xl uppercase tracking-[0.08em] whitespace-nowrap">
        {[...PHRASES, ...PHRASES].map((text, i) => (
          <span key={i} className="mx-6 inline-flex items-center gap-6">
            <span>{text}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#C25E44]" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
