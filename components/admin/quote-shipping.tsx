'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatUsd, formatBsd } from '@/lib/utils/format';
import { Truck } from 'lucide-react';

export function QuoteShipping({ order }: { order: any }) {
  const router = useRouter();
  const [shipping, setShipping] = useState<string>(order.shipping_usd ? String(order.shipping_usd) : '');
  const [notes, setNotes] = useState(order.admin_notes ?? '');
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const subtotal = Number(order.subtotal_usd) - Number(order.discount_usd ?? 0);
  const shippingNum = parseFloat(shipping) || 0;
  const total = subtotal + shippingNum;
  const totalBs = total * Number(order.exchange_rate_used);

  const isQuoteable = order.status === 'awaiting_shipping_quote' || order.status === 'pendiente_pago';
  if (!isQuoteable) return null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      setErr(null);
      const res = await fetch(`/api/admin/orders/${order.id}/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shipping_usd: shippingNum, admin_notes: notes || null }),
      });
      const data = await res.json();
      if (!res.ok) { setErr(data.error ?? 'Error'); return; }
      router.refresh();
    });
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={submit} className="grid gap-4">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Cotización de envío</h2>
          </div>

          <div className="grid gap-1.5">
            <Label>Costo de envío (USD)</Label>
            <Input
              type="number" step="0.01" min="0" required
              value={shipping} onChange={(e) => setShipping(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="grid gap-1.5">
            <Label>Notas internas (opcional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>

          <div className="grid gap-1 rounded-md bg-muted/50 p-3 text-sm">
            <div className="flex justify-between"><span>Subtotal productos</span><span>{formatUsd(subtotal)}</span></div>
            <div className="flex justify-between"><span>Envío</span><span>{formatUsd(shippingNum)}</span></div>
            <div className="flex justify-between border-t border-border/60 pt-1 font-semibold"><span>Total</span><span>{formatUsd(total)}</span></div>
            <div className="flex justify-between text-xs text-muted-foreground"><span>Total en Bs.</span><span>{formatBsd(totalBs)}</span></div>
          </div>

          {err && <Alert variant="destructive"><AlertDescription>{err}</AlertDescription></Alert>}

          <Button type="submit" disabled={pending}>
            {pending ? 'Enviando…' : order.status === 'pendiente_pago' ? 'Actualizar cotización' : 'Enviar cotización y notificar al cliente'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
