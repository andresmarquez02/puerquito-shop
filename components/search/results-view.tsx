'use client';
import { useState } from 'react';
import { Grid3x3, List } from 'lucide-react';
import { ProductCard } from '@/components/search/product-card';
import { ProductCardSkeleton, ProductListSkeleton } from '@/components/search/product-card-skeleton';
import type { View } from '@/components/search/marketplace-filters';
import type { NormalizedProduct } from '@/types/db';

type Props = {
  items: NormalizedProduct[];
  effectiveRate: number;
  wishlistIds: string[];
  initialView: View;
  finalPrices?: Record<string, number>;
};

export function ResultsView({ items, effectiveRate, wishlistIds, initialView, finalPrices }: Props) {
  const [view, setView] = useState<View>(initialView);
  const [pending, setPending] = useState(false);

  function swap(next: View) {
    if (next === view || pending) return;
    setPending(true);
    setTimeout(() => {
      setView(next);
      setPending(false);
    }, 180);
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[14px] border-[1.5px] border-dashed border-[hsl(var(--border)/0.6)] bg-card py-16 text-center">
        <h3 className="font-serif text-2xl">Sin resultados</h3>
        <p className="text-sm text-muted-foreground">Prueba con otra búsqueda o cambia los filtros.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <div className="flex overflow-hidden rounded-lg border-[1.5px] border-border">
          <button
            type="button"
            onClick={() => swap('grid')}
            aria-label="Vista grid"
            disabled={pending}
            className={'flex h-9 w-10 items-center justify-center transition ' + (view === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted/30')}
          >
            <Grid3x3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => swap('list')}
            aria-label="Vista lista"
            disabled={pending}
            className={'flex h-9 w-10 items-center justify-center transition ' + (view === 'list' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted/30')}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {pending ? (
        view === 'grid' ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: Math.min(items.length, 6) }).map((_, i) => <ProductListSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: Math.min(items.length, 8) }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        )
      ) : view === 'list' ? (
        <div className="flex flex-col gap-3">
          {items.map((p) => <ProductCard key={p.id} product={p} effectiveRate={effectiveRate} view="list" wishlistIds={wishlistIds} displayPriceUsd={finalPrices?.[p.id]} />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} effectiveRate={effectiveRate} wishlistIds={wishlistIds} displayPriceUsd={finalPrices?.[p.id]} />)}
        </div>
      )}
    </div>
  );
}
