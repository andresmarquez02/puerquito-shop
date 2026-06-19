import { Skeleton, FormSkeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-40" />
        <FormSkeleton rows={5} />
        <FormSkeleton rows={3} />
      </div>
      <aside className="flex flex-col gap-3 rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-6">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="mt-3 h-11 w-full rounded-lg" />
      </aside>
    </div>
  );
}
