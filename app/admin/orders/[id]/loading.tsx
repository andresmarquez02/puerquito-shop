import { Skeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
      <Skeleton className="h-32 rounded-[14px]" />
      <Skeleton className="h-48 rounded-[14px]" />
      <Skeleton className="h-28 rounded-[14px]" />
      <Skeleton className="h-32 rounded-[14px]" />
    </div>
  );
}
