import { PageHeaderSkeleton, StatsSkeleton, TableSkeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeaderSkeleton />
      <StatsSkeleton count={4} />
      <TableSkeleton rows={5} cols={5} />
    </div>
  );
}
