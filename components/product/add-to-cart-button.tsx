'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { addToCart, type CartLine } from '@/lib/cart/actions';
import { ShoppingCart } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';

type Base = Omit<CartLine, 'quantity'>;

export function AddToCartButton({ product }: { product: Base }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [pending, start] = useTransition();
  const [authOpen, setAuthOpen] = useState(false);

  function persistPending() {
    const saved = JSON.parse(localStorage.getItem('cart') ?? '[]');
    saved.push({ ...product, quantity: qty });
    localStorage.setItem('cart', JSON.stringify(saved));
  }

  function handleClick() {
    start(async () => {
      const result = await addToCart({ ...product, quantity: qty });
      if (!result.ok && result.needsAuth) {
        persistPending();
        setAuthOpen(true);
      } else {
        router.push('/cart');
      }
    });
  }

  const redirectTo = typeof window !== 'undefined' ? window.location.pathname : '/cart';

  return (
    <>
      <div className="flex gap-2">
        <Input
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-20"
        />
        <Button onClick={handleClick} disabled={pending} size="lg" className="flex-1">
          <ShoppingCart className="h-4 w-4" />
          {pending ? 'Agregando…' : 'Agregar al carrito'}
        </Button>
      </div>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} initialMode="login" redirectTo={redirectTo} />
    </>
  );
}
