export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-hidden="true">
      <div className="aspect-[4/5] w-full bg-[var(--surface-2)] rounded-[2px]" />
      <div className="h-3 w-2/3 bg-[var(--surface-2)] rounded-[2px]" />
      <div className="h-3 w-1/3 bg-[var(--surface-2)] rounded-[2px]" />
    </div>
  );
}
