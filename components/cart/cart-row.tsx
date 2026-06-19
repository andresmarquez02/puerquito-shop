'use client';
import Image from 'next/image';
import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { PriceDisplay } from '@/components/price-display';
import { updateCartQty, removeFromCart } from '@/lib/cart/actions';
import { Trash2 } from 'lucide-react';

export function CartRow({ item, effectiveRate, finalPriceUsd }: { item: any; effectiveRate: number; finalPriceUsd?: number }) {
  const [pending, start] = useTransition();
  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="relative h-20 w-20 shrink-0 rounded bg-muted">
        {item.image_url && <Image src={item.image_url} alt="" fill unoptimized className="object-contain p-1" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
        <PriceDisplay priceUsd={finalPriceUsd ?? Number(item.price_usd)} effectiveRate={effectiveRate} size="sm" />
      </div>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          min={1}
          defaultValue={item.quantity}
          className="w-16"
          onChange={(e) => {
            const q = Math.max(1, parseInt(e.target.value) || 1);
            start(() => updateCartQty(item.id, q));
          }}
        />
        <Button variant="ghost" size="icon" disabled={pending} onClick={() => start(() => removeFromCart(item.id))}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
