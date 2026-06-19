export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card">
      <div className="skeleton aspect-square" />
      <div className="flex flex-col gap-2 p-4">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="mt-2 flex items-end justify-between">
          <div className="flex flex-col gap-1">
            <div className="skeleton h-4 w-20 rounded" />
            <div className="skeleton h-3 w-14 rounded" />
          </div>
          <div className="skeleton h-9 w-9 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProductListSkeleton() {
  return (
    <div className="flex gap-4 rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-3">
      <div className="skeleton h-28 w-28 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="skeleton h-3 w-14 rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="mt-auto flex items-end justify-between">
          <div className="skeleton h-5 w-24 rounded" />
          <div className="skeleton h-9 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
