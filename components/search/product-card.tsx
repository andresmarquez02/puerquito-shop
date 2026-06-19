import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { PriceDisplay } from '@/components/price-display';
import { WishlistHeart } from '@/components/search/wishlist-heart';
import { QuickAddButton } from '@/components/search/quick-add-button';
import type { NormalizedProduct } from '@/types/db';

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  return (
    <span className="flex items-center gap-0.5 text-[#f5a623]">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-3 w-3" fill={i < full ? 'currentColor' : 'none'} strokeWidth={1.5} />
      ))}
    </span>
  );
}

export function ProductCard({
  product,
  effectiveRate,
  view = 'grid',
  wishlistIds,
  displayPriceUsd,
}: {
  product: NormalizedProduct;
  effectiveRate: number;
  view?: 'grid' | 'list';
  wishlistIds?: string[];
  displayPriceUsd?: number;
}) {
  const img = product.images[0] || '';
  const rating = product.rating ?? 0;
  const category = (product as any).category as string | undefined;
  const href = `/product/${encodeURIComponent(product.id)}`;
  const shownPrice = displayPriceUsd ?? product.price_usd;

  const cartLine = {
    product_id: product.id,
    product_source: product.source,
    title: product.title,
    image_url: img,
    price_usd: product.price_usd,
  };
  const wishlistItem = { ...cartLine };

  if (view === 'list') {
    return (
      <article className="group relative flex overflow-hidden rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
        <Link href={href} aria-label={product.title} className="absolute inset-0 z-[1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[14px]" />
        <div className="relative aspect-square w-40 flex-shrink-0 bg-[hsl(var(--background))]">
          <div className="pointer-events-none absolute inset-0 img-stripes opacity-50" />
          {img && <Image src={img} alt={product.title} fill sizes="160px" className="pointer-events-none relative z-[1] object-contain p-3" unoptimized />}
          <span className="source-pill">Amazon</span>
          <WishlistHeart productId={product.id} item={wishlistItem} serverIds={wishlistIds} />
        </div>
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            {category && <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--brand-5))]">{category}</div>}
            <h3 className="line-clamp-1 text-base font-semibold leading-snug">{product.title}</h3>
            {rating > 0 && (
              <div className="mt-2 flex items-center gap-1.5"><Stars rating={rating} /><span className="text-xs text-muted-foreground">{rating.toFixed(1)}</span></div>
            )}
          </div>
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <PriceDisplay priceUsd={shownPrice} effectiveRate={effectiveRate} size="md" />
              <span className="text-[10px] text-muted-foreground">Incluye envío a Venezuela</span>
            </div>
            <div className="relative z-[2]"><QuickAddButton product={cartLine} /></div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card transition-all duration-200 hover:-translate-y-1 hover:border-secondary hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
      <Link href={href} aria-label={product.title} className="absolute inset-0 z-[1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[14px]" />
      <div className="relative aspect-square overflow-hidden bg-[hsl(var(--background))]">
        <div className="pointer-events-none absolute inset-0 img-stripes opacity-50" />
        {img && (
          <Image
            src={img}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="pointer-events-none relative z-[1] object-contain p-4 transition-transform duration-300 group-hover:scale-[1.04]"
            unoptimized
          />
        )}
        <span className="source-pill">Amazon</span>
        <WishlistHeart productId={product.id} item={wishlistItem} serverIds={wishlistIds} />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {category && <div className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--brand-5))]">{category}</div>}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.title}</h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex flex-col gap-1">
            <PriceDisplay priceUsd={shownPrice} effectiveRate={effectiveRate} size="sm" />
            {rating > 0 && (
              <div className="flex items-center gap-1"><Stars rating={rating} /><span className="text-[10px] text-muted-foreground">{rating.toFixed(1)}</span></div>
            )}
          </div>
          <div className="relative z-[2]"><QuickAddButton product={cartLine} /></div>
        </div>
      </div>
    </article>
  );
}
