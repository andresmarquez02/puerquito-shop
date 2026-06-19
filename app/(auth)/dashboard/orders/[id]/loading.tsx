import { Skeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div className="grid gap-6">
      <div className="flex items-baseline justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-7 w-28 rounded-full" />
      </div>
      <Skeleton className="h-28 rounded-[14px]" />
      <Skeleton className="h-48 rounded-[14px]" />
      <Skeleton className="h-32 rounded-[14px]" />
      <Skeleton className="h-36 rounded-[14px]" />
    </div>
  );
}
