import { ProductCardSkeleton } from '@/components/search/product-card-skeleton';
import { Loader2 } from 'lucide-react';

export default function SearchLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Catálogo de productos</h1>
        <p className="text-sm text-muted-foreground">Precios en vivo de Amazon — actualizados a diario</p>
      </div>

      <div className="h-[52px] animate-pulse rounded-xl bg-[hsl(var(--muted)/0.5)]" />

      <div className="flex items-center gap-3 rounded-xl border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card px-4 py-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        Buscando productos en Amazon…
      </div>

      <div className="flex gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-[38px] w-20 animate-pulse rounded-lg bg-[hsl(var(--muted)/0.5)]" />
        ))}
      </div>

      <div className="flex flex-col gap-6 md:flex-row-reverse md:items-start">
        <div className="hidden md:block md:w-[280px] md:flex-shrink-0">
          <div className="h-[420px] animate-pulse rounded-[14px] bg-[hsl(var(--muted)/0.5)]" />
        </div>
        <section className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
