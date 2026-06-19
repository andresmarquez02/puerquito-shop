'use client';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { removeWishlist } from '@/lib/wishlist/actions';

export function WishlistRemoveButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(async () => { await removeWishlist(productId); router.refresh(); })}
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:border-[hsl(var(--brand-6))] hover:text-[hsl(var(--brand-6))] disabled:opacity-60"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {pending ? 'Quitando…' : 'Quitar de favoritos'}
    </button>
  );
}
