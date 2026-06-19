export default function ProductLoading() {
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_400px]">
      <div className="flex flex-col gap-3">
        <div className="skeleton aspect-square rounded-[18px]" />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-20 w-20 rounded-xl" />
          ))}
        </div>
      </div>
      <aside className="flex flex-col gap-4 rounded-[18px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-6">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="flex flex-col gap-2">
          <div className="skeleton h-6 w-full rounded" />
          <div className="skeleton h-6 w-5/6 rounded" />
          <div className="skeleton h-6 w-3/5 rounded" />
        </div>
        <div className="flex items-end gap-3">
          <div className="skeleton h-10 w-32 rounded" />
          <div className="skeleton h-5 w-20 rounded" />
        </div>
        <div className="skeleton h-4 w-40 rounded" />
        <div className="mt-2 flex flex-col gap-2 border-t border-[hsl(var(--border)/0.6)] pt-4">
          <div className="skeleton h-12 w-full rounded-xl" />
          <div className="skeleton h-12 w-full rounded-xl" />
        </div>
        <div className="skeleton mt-2 h-24 w-full rounded-xl" />
      </aside>
    </div>
  );
}
