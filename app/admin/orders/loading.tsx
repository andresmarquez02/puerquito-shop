import { PageHeaderSkeleton, TableSkeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <TableSkeleton rows={8} cols={7} />
    </div>
  );
}
