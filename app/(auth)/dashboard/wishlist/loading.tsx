import { PageHeaderSkeleton } from '@/components/ui/skeletons';
import { ProductCardSkeleton } from '@/components/search/product-card-skeleton';

export default function Loading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
