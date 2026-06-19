'use client';
import { useEffect, useState, useTransition } from 'react';
import { Heart } from 'lucide-react';
import { toggleWishlist, type WishlistItem } from '@/lib/wishlist/actions';

const KEY = 'puerquito:wishlist';

function readLocal(): WishlistItem[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}

function writeLocal(items: WishlistItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('puerquito:wishlist-changed'));
}

export function WishlistHeart({
  productId,
  item,
  serverIds,
}: {
  productId: string;
  item?: WishlistItem;
  serverIds?: string[];
}) {
  const [active, setActive] = useState(serverIds?.includes(productId) ?? false);
  const [, start] = useTransition();

  useEffect(() => {
    if (serverIds) { setActive(serverIds.includes(productId)); return; }
    setActive(readLocal().some((x) => x.product_id === productId));
  }, [productId, serverIds]);

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const willBeActive = !active;
    setActive(willBeActive);

    if (item) {
      start(async () => {
        const r = await toggleWishlist(item);
        if (r.needsAuth) {
          const list = readLocal();
          const next = willBeActive
            ? [...list.filter((x) => x.product_id !== productId), item]
            : list.filter((x) => x.product_id !== productId);
          writeLocal(next);
          return;
        }
        if (r.ok) setActive(r.active);
        else setActive(!willBeActive);
      });
    } else {
      const list = readLocal();
      const next = willBeActive
        ? [...list.filter((x) => x.product_id !== productId), { product_id: productId, product_source: 'amazon', title: '', image_url: '', price_usd: 0 } as WishlistItem]
        : list.filter((x) => x.product_id !== productId);
      writeLocal(next);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={active ? 'Quitar de favoritos' : 'Añadir a favoritos'}
      aria-pressed={active}
      className="absolute right-2.5 top-2.5 z-[3] flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-110"
    >
      <Heart
        className="h-4 w-4"
        strokeWidth={2}
        style={{
          fill: active ? 'hsl(var(--brand-4))' : 'none',
          stroke: active ? 'hsl(var(--brand-6))' : 'hsl(var(--muted-foreground))',
        }}
      />
    </button>
  );
}
