import { unifiedSearch } from '@/lib/search';
import { getEffectiveRate } from '@/lib/exchange-rate';
import { SearchInput } from '@/components/search/search-input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FilterSidebar, MarketplaceToolbar, type Sort, type View } from '@/components/search/marketplace-filters';
import { ResultsView } from '@/components/search/results-view';
import { getWishlistIds } from '@/lib/wishlist/actions';
import { PackageSearch, ShieldAlert } from 'lucide-react';
import { calculateFinalPrices } from '@/lib/pricing/final-price';

interface Props {
  searchParams: Promise<{
    q?: string;
    min?: string;
    max?: string;
    sort?: Sort;
    view?: View;
  }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q ?? '';
  const sort: Sort = sp.sort ?? 'relevance';
  const view: View = sp.view ?? 'grid';

  if (!q) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/40">
          <PackageSearch className="h-7 w-7 text-primary" />
        </div>
        <h1 className="font-serif text-4xl tracking-tight">
          Descubre productos de <span className="text-primary">Amazon</span>
        </h1>
        <p className="text-muted-foreground">
          Busca por palabra clave o pega una URL de Amazon. Te mostramos el precio final en USD y en Bs.
        </p>
        <SearchInput />
      </div>
    );
  }

  const [searchResult, rate, wishlistIds] = await Promise.all([
    unifiedSearch(q).catch((e) => ({ items: [], total: 0, errors: [{ source: 'search', message: e.message }] })),
    getEffectiveRate().catch(() => ({ effective: 0, base: 0, surcharge_percent: 0, source: '', stale: true })),
    getWishlistIds().catch(() => [] as string[]),
  ]);

  const { items, errors } = searchResult;
  const blocked = (searchResult as any).blocked === true;

  if (blocked) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[hsl(var(--brand-6)/0.15)] text-[hsl(var(--brand-6))]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-serif text-3xl tracking-tight md:text-4xl">Búsqueda no permitida</h1>
        <p className="max-w-md text-sm text-muted-foreground">{errors[0]?.message}</p>
        <SearchInput />
      </div>
    );
  }

  const min = sp.min ? parseFloat(sp.min) : undefined;
  const max = sp.max ? parseFloat(sp.max) : undefined;

  let filtered = items.filter(
    (p) => (min == null || p.price_usd >= min) && (max == null || p.price_usd <= max),
  );

  if (sort === 'price_asc') filtered = [...filtered].sort((a, b) => a.price_usd - b.price_usd);
  else if (sort === 'price_desc') filtered = [...filtered].sort((a, b) => b.price_usd - a.price_usd);
  else if (sort === 'rating') filtered = [...filtered].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  const breakdowns = await calculateFinalPrices(
    filtered.map((p) => ({ priceUsd: p.price_usd, weightG: p.weight_g ?? null })),
  );
  const finalPrices: Record<string, number> = {};
  filtered.forEach((p, i) => { finalPrices[p.id] = breakdowns[i].final_usd; });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Catálogo de productos</h1>
        <p className="text-sm text-muted-foreground">Precios en vivo de Amazon — actualizados a diario</p>
      </div>

      <SearchInput defaultValue={q} />

      {(() => {
        const visible = errors.filter((e) => !/no\s+configurad/i.test(e.message));
        if (!visible.length) return null;
        return (
          <Alert variant="warning">
            <AlertTitle>Algunas fuentes fallaron</AlertTitle>
            <AlertDescription>
              {visible.map((e, i) => <div key={i}>• <strong>{e.source}</strong>: {e.message}</div>)}
            </AlertDescription>
          </Alert>
        );
      })()}

      <div className="flex flex-col gap-6 md:flex-row-reverse md:items-start">
        <div className="md:sticky md:top-20 md:w-[280px] md:flex-shrink-0 md:self-start">
          <FilterSidebar sort={sort} min={sp.min ?? ''} max={sp.max ?? ''} />
          <div className="mt-4 hidden rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-5 md:block">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Sobre Puerquito</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Scrapeamos precios en vivo de Amazon para ayudarte a encontrar las mejores
              ofertas en un solo lugar, con envío a Venezuela.
            </p>
          </div>
        </div>

        <section className="flex min-w-0 flex-1 flex-col gap-4">
          <MarketplaceToolbar q={q} resultCount={filtered.length} sort={sort} />
          <ResultsView items={filtered} effectiveRate={rate.effective} wishlistIds={wishlistIds} initialView={view} finalPrices={finalPrices} />
        </section>
      </div>
    </div>
  );
}
