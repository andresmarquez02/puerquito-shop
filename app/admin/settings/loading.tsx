import { PageHeaderSkeleton, FormSkeleton } from '@/components/ui/skeletons';

export default function Loading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <FormSkeleton rows={6} />
    </div>
  );
}
