import { Link } from 'react-router-dom';
import { CheckCircle2, Package, Truck } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';

export function OrderSuccessPage() {
  const latestOrder = useAuthStore((s) => s.orders[0]);

  return (
    <div className="bg-[#F6F3EC] text-[#163A34] min-h-[75vh] py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-white border border-[#163A34]/15 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-8 w-8 text-[#163A34] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#163A34]/10 text-[#163A34] text-[10px] font-bold uppercase tracking-widest">
              Prepaid Order Placed
            </span>
            <h1 className="font-display text-3xl sm:text-4xl text-[#163A34]">
              Order Confirmed
            </h1>
            <p className="text-sm text-[#4E5B56]">
              Thank you for shopping with MADVIRA. Your heavyweight drop is being prepared for dispatch.
            </p>
          </div>
        </div>

        {latestOrder && (
          <div className="rounded-xl bg-[#F6F3EC] border border-[#163A34]/12 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#163A34]/10 pb-3 text-xs">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[#163A34]">
                <Package className="h-4 w-4 text-[#C25E44]" />
                <span>Order ID: {latestOrder.id}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 font-medium text-[#4E5B56]">
                <Truck className="h-4 w-4 text-[#163A34]" />
                <span>Est. Delivery: 3–5 Business Days</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#4E5B56]">
              <span>Items Ordered</span>
              <span className="font-semibold text-[#163A34]">
                {latestOrder.itemsCount} {latestOrder.itemsCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#163A34]/10 text-sm font-bold text-[#163A34]">
              <span>Total Paid</span>
              <span>₹{latestOrder.total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link to="/account/orders">
            <Button className="rounded-xl">View My Orders</Button>
          </Link>
          <Link to="/shop">
            <Button variant="secondary" className="rounded-xl">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
