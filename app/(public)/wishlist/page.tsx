import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { getEffectiveRate } from '@/lib/exchange-rate';
import { PriceDisplay } from '@/components/price-display';
import { WishlistRemoveButton } from '@/components/search/wishlist-remove-button';
import { GuestWishlist } from '@/components/wishlist/guest-wishlist';
import { Heart, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const rate = await getEffectiveRate().catch(() => ({ effective: 0, base: 0, surcharge_percent: 0, source: '', stale: true }));

  if (!user) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div>
          <h1 className="font-serif text-3xl tracking-tight md:text-4xl">Mis favoritos</h1>
          <p className="mt-1 text-sm text-muted-foreground">Productos que guardaste para después.</p>
        </div>
        <GuestWishlist effectiveRate={rate.effective} />
      </div>
    );
  }

  const { data: items } = await supabase
    .from('wishlist_items')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  const list = items ?? [];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="font-serif text-3xl tracking-tight md:text-4xl">Mis favoritos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {list.length} producto{list.length === 1 ? '' : 's'} guardado{list.length === 1 ? '' : 's'}
        </p>
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-[hsl(var(--border)/0.6)] bg-card py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[hsl(var(--brand-4)/0.25)] text-[hsl(var(--brand-6))]">
            <Heart className="h-6 w-6" />
          </div>
          <h3 className="font-serif text-2xl">Aún no tienes favoritos</h3>
          <p className="max-w-xs text-sm text-muted-foreground">Toca el corazón en cualquier producto para guardarlo aquí.</p>
          <Link
            href="/search"
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-95"
          >
            Explorar productos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((it) => (
            <article key={it.id} className="group relative flex flex-col overflow-hidden rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card transition-all hover:-translate-y-1 hover:border-secondary hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
              <Link href={`/product/${encodeURIComponent(it.product_id)}`} aria-label={it.title} className="absolute inset-0 z-[1] rounded-[14px]" />
              <div className="relative aspect-square overflow-hidden bg-[hsl(var(--muted)/0.4)]">
                <div className="absolute inset-0 img-stripes opacity-50" />
                {it.image_url && (
                  <Image src={it.image_url} alt={it.title} fill sizes="33vw" className="relative z-[1] object-contain p-4" unoptimized />
                )}
                <span className="source-pill">Amazon</span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{it.title}</h3>
                <div className="mt-auto flex items-end justify-between gap-2">
                  <PriceDisplay priceUsd={Number(it.price_usd)} effectiveRate={rate.effective} size="sm" />
                  <div className="relative z-[2]">
                    <WishlistRemoveButton productId={it.product_id} />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
