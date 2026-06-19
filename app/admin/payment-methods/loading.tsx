import { PageHeaderSkeleton, CardsSkeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <CardsSkeleton count={4} />
    </div>
  );
}
