'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Check } from 'lucide-react';
import { addToCart, type CartLine } from '@/lib/cart/actions';
import { AuthModal } from '@/components/auth/auth-modal';

export function QuickAddButton({ product }: { product: Omit<CartLine, 'quantity'> }) {
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [pending, start] = useTransition();
  const [authOpen, setAuthOpen] = useState(false);
  const [redirectTo, setRedirectTo] = useState('/cart');

  function handle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    start(async () => {
      const r = await addToCart({ ...product, quantity: 1 });
      if (!r.ok && r.needsAuth) {
        const saved = JSON.parse(localStorage.getItem('cart') ?? '[]');
        saved.push({ ...product, quantity: 1 });
        localStorage.setItem('cart', JSON.stringify(saved));
        setRedirectTo(location.pathname + location.search);
        setAuthOpen(true);
        return;
      }
      setAdded(true);
      router.refresh();
      setTimeout(() => setAdded(false), 1800);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handle}
        disabled={pending}
        aria-label="Agregar al carrito"
        className={
          'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-white transition-all hover:scale-105 disabled:opacity-60 ' +
          (added ? 'bg-[hsl(var(--brand-6))]' : 'bg-primary hover:brightness-90')
        }
      >
        {added ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <Plus className="h-4 w-4" strokeWidth={2.2} />}
      </button>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} initialMode="login" redirectTo={redirectTo} />
    </>
  );
}
