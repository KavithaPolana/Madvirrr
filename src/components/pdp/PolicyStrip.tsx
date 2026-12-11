import { RefreshCw, ShieldCheck, Truck } from 'lucide-react';

export function PolicyStrip() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-[#163A34]/15 bg-[#EDE7DB]/60 rounded-xl p-3.5 text-xs text-[#4E5B56]">
      <div className="flex items-center gap-2">
        <RefreshCw className="h-4 w-4 text-[#C25E44] shrink-0" />
        <span>7-Day Exchange (Demo)</span>
      </div>
      <div className="flex items-center gap-2">
        <Truck className="h-4 w-4 text-[#C25E44] shrink-0" />
        <span>Free Rs. 999+ Shipping</span>
      </div>
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[#C25E44] shrink-0" />
        <span>Prepaid Only · No COD</span>
      </div>
    </div>
  );
}
