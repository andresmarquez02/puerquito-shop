import { PageHeaderSkeleton, StatsSkeleton, Skeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeaderSkeleton />
      <StatsSkeleton count={4} />
      <Skeleton className="h-72 w-full rounded-[14px]" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-64 rounded-[14px]" />
        <Skeleton className="h-64 rounded-[14px]" />
      </div>
    </div>
  );
}
