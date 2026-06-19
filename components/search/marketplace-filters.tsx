'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

export type Sort = 'relevance' | 'price_asc' | 'price_desc' | 'rating';
export type View = 'grid' | 'list';

const SORT_LABELS: Record<Sort, string> = {
  relevance: 'Más relevantes',
  price_asc: 'Precio: menor a mayor',
  price_desc: 'Precio: mayor a menor',
  rating: 'Mejor valorados',
};

function useUpdate() {
  const router = useRouter();
  const sp = useSearchParams();
  const [, start] = useTransition();
  return (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    start(() => router.push(`/search?${next.toString()}`));
  };
}

export function MarketplaceToolbar({
  q,
  resultCount,
  sort,
  onOpenFilters,
}: {
  q: string;
  resultCount: number;
  sort: Sort;
  onOpenFilters?: () => void;
}) {
  const update = useUpdate();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm font-medium text-muted-foreground">
        <span className="font-semibold text-foreground">{resultCount}</span>{' '}
        resultado{resultCount === 1 ? '' : 's'}
        {q && <> para <span className="font-semibold text-foreground">&ldquo;{q}&rdquo;</span></>}
      </p>
      {onOpenFilters && (
        <button
          type="button"
          onClick={onOpenFilters}
          className="ml-auto flex items-center gap-2 rounded-lg border-[1.5px] border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:border-secondary hover:text-primary md:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" /> Filtros
        </button>
      )}
      <div className="flex items-center gap-2 md:ml-auto">
        <select
          value={sort}
          onChange={(e) => update({ sort: e.target.value === 'relevance' ? null : e.target.value })}
          className="h-9 appearance-none rounded-lg border-[1.5px] border-border bg-card px-3 pr-8 text-xs font-medium outline-none focus:border-secondary"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23a8a49a' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 10px center',
          }}
          aria-label="Ordenar"
        >
          {(Object.keys(SORT_LABELS) as Sort[]).map((k) => (
            <option key={k} value={k}>{SORT_LABELS[k]}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function FilterSidebar({
  sort,
  min,
  max,
}: {
  sort: Sort;
  min: string;
  max: string;
}) {
  const update = useUpdate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [minInput, setMinInput] = useState(min);
  const [maxInput, setMaxInput] = useState(max);

  const content = (
    <>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-serif text-xl tracking-tight">Filtrar productos</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setMinInput(''); setMaxInput(''); update({ min: null, max: null, sort: null }); }}
            className="text-xs font-medium text-[hsl(var(--brand-6))] hover:underline"
          >
            Limpiar
          </button>
          <button type="button" onClick={() => setMobileOpen(false)} className="md:hidden" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-5 border-b border-[hsl(var(--border)/0.6)] pb-5">
        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Precio (USD)</p>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => { e.preventDefault(); update({ min: minInput || null, max: maxInput || null }); }}
        >
          <label className="flex-1 text-[10px] text-muted-foreground">
            Mín
            <input
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              type="number"
              min={0}
              step="0.01"
              placeholder="0"
              className="mt-1 h-9 w-full rounded-lg border-[1.5px] border-border bg-card px-2.5 text-xs outline-none focus:border-secondary"
            />
          </label>
          <label className="flex-1 text-[10px] text-muted-foreground">
            Máx
            <input
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              type="number"
              min={0}
              step="0.01"
              placeholder="∞"
              className="mt-1 h-9 w-full rounded-lg border-[1.5px] border-border bg-card px-2.5 text-xs outline-none focus:border-secondary"
            />
          </label>
          <button type="submit" className="h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:brightness-95">
            OK
          </button>
        </form>
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Ordenar por</p>
        <div className="flex flex-col gap-1.5">
          {(Object.keys(SORT_LABELS) as Sort[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => update({ sort: s === 'relevance' ? null : s })}
              className={
                'rounded-md border-[1.5px] px-3 py-2 text-left text-xs font-medium transition ' +
                (sort === s
                  ? 'border-[hsl(var(--brand-3))] bg-[hsl(var(--brand-3))] text-foreground'
                  : 'border-border bg-card text-muted-foreground hover:border-secondary')
              }
            >
              {SORT_LABELS[s]}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Abrir filtros"
        className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg md:hidden"
      >
        <SlidersHorizontal className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={
          'border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-5 ' +
          'fixed inset-y-0 right-0 z-50 w-[320px] overflow-y-auto transition-transform duration-200 ' +
          'md:static md:w-auto md:rounded-[14px] md:translate-x-0 md:overflow-visible md:z-auto md:inset-auto ' +
          (mobileOpen ? 'translate-x-0' : 'translate-x-full')
        }
      >
        {content}
      </aside>
    </>
  );
}
