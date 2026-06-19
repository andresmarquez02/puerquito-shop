'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ArrowRight, Trash2 } from 'lucide-react';
import { PriceDisplay } from '@/components/price-display';
import { AuthModal } from '@/components/auth/auth-modal';
import type { WishlistItem } from '@/lib/wishlist/actions';

const KEY = 'puerquito:wishlist';

export function GuestWishlist({ effectiveRate }: { effectiveRate: number }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  function read() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as WishlistItem[];
      setItems(raw.filter((x) => x && x.product_id));
    } catch { setItems([]); }
  }

  useEffect(() => {
    setMounted(true);
    read();
    const h = () => read();
    window.addEventListener('puerquito:wishlist-changed', h);
    window.addEventListener('storage', h);
    return () => {
      window.removeEventListener('puerquito:wishlist-changed', h);
      window.removeEventListener('storage', h);
    };
  }, []);

  function remove(productId: string) {
    const next = items.filter((x) => x.product_id !== productId);
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('puerquito:wishlist-changed'));
    setItems(next);
  }

  if (!mounted) return null;

  if (items.length === 0) {
    return (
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
    );
  }

  return (
    <>
      <div className="rounded-xl border-[1.5px] border-primary bg-[hsl(var(--brand-2)/0.25)] p-4 text-sm">
        <p className="font-semibold">Favoritos guardados en este dispositivo</p>
        <p className="mt-1 text-muted-foreground">
          Inicia sesión para sincronizarlos en todos tus dispositivos.{' '}
          <button onClick={() => setAuthOpen(true)} className="font-semibold text-primary hover:underline">
            Entrar / Registrarme
          </button>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <article key={it.product_id} className="group relative flex flex-col overflow-hidden rounded-[14px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card transition-all hover:-translate-y-1 hover:border-secondary hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
            <Link href={`/product/${encodeURIComponent(it.product_id)}`} aria-label={it.title} className="absolute inset-0 z-[1] rounded-[14px]" />
            <div className="relative aspect-square overflow-hidden bg-[hsl(var(--muted)/0.4)]">
              <div className="absolute inset-0 img-stripes opacity-50" />
              {it.image_url && <Image src={it.image_url} alt={it.title} fill sizes="33vw" className="relative z-[1] object-contain p-4" unoptimized />}
              <span className="source-pill">Amazon</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{it.title}</h3>
              <div className="mt-auto flex items-end justify-between gap-2">
                <PriceDisplay priceUsd={Number(it.price_usd)} effectiveRate={effectiveRate} size="sm" />
                <button
                  type="button"
                  onClick={() => remove(it.product_id)}
                  className="relative z-[2] flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:border-[hsl(var(--brand-6))] hover:text-[hsl(var(--brand-6))]"
                  aria-label="Quitar de favoritos"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} initialMode="login" redirectTo="/wishlist" />
    </>
  );
}
