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
import { Info, CreditCard, SplitSquareHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type Props = {
  items: any[];
  profile: any;
  rate: { effective: number; base: number; surcharge_percent: number };
  totalFinal: number;
  splitAvailable: boolean;
  splitMinOrder: number;
};

export function CheckoutForm({ items, profile, rate, totalFinal, splitAvailable, splitMinOrder }: Props) {
  const router = useRouter();
  const [address, setAddress] = useState({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    address: profile?.address ?? '',
    city: profile?.city ?? '',
    state: profile?.state ?? '',
    notes: '',
  });
  const [paymentPlan, setPaymentPlan] = useState<'full' | 'split_50_50'>('full');
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const halfFinal = totalFinal / 2;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      setErr(null);
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          address,
          subtotal_usd: totalFinal,
          exchange_rate_used: rate.effective,
          customer_notes: address.notes || null,
          payment_plan: paymentPlan,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setErr(data.error ?? 'Error'); return; }
      router.push(`/dashboard/orders/${data.order_id}/pay`);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <Alert variant="info">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <AlertDescription>
            El precio mostrado ya incluye gestión de compra en EE.UU., consolidación en Miami y envío a Venezuela.
            Al confirmar pasas directo al pago.
          </AlertDescription>
        </div>
      </Alert>

      <Card>
        <CardContent className="grid gap-3 p-6">
          <h2 className="font-semibold">Dirección de entrega</h2>
          <div className="grid gap-1.5"><Label>Nombre completo</Label><Input required value={address.full_name} onChange={(e) => setAddress({ ...address, full_name: e.target.value })} /></div>
          <div className="grid gap-1.5"><Label>Teléfono *</Label><Input required value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} /></div>
          <div className="grid gap-1.5"><Label>Dirección</Label><Input required value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5"><Label>Ciudad</Label><Input required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} /></div>
            <div className="grid gap-1.5"><Label>Estado</Label><Input required value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} /></div>
          </div>
          <div className="grid gap-1.5"><Label>Notas (opcional)</Label><Textarea value={address.notes} onChange={(e) => setAddress({ ...address, notes: e.target.value })} /></div>
        </CardContent>
      </Card>

      {splitAvailable && (
        <Card>
          <CardContent className="grid gap-3 p-6">
            <h2 className="font-semibold">Plan de pago</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentPlan('full')}
                className={cn(
                  'flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition',
                  paymentPlan === 'full'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  <span className="text-sm font-semibold">Pago único</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Pagas el 100% ahora.</p>
                <p className="text-lg font-bold">{formatUsd(totalFinal)}</p>
              </button>
              <button
                type="button"
                onClick={() => setPaymentPlan('split_50_50')}
                className={cn(
                  'flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition',
                  paymentPlan === 'split_50_50'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <div className="flex items-center gap-2">
                  <SplitSquareHorizontal className="h-4 w-4" />
                  <span className="text-sm font-semibold">Pago en 2 partes</span>
                </div>
                <p className="text-[11px] text-muted-foreground">50% ahora + 50% al llegar a Venezuela.</p>
                <p className="text-lg font-bold">{formatUsd(halfFinal)} <span className="text-xs font-normal text-muted-foreground">×2</span></p>
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {!splitAvailable && totalFinal < splitMinOrder && (
        <p className="text-xs text-muted-foreground">
          El pago en 2 partes está disponible para pedidos desde {formatUsd(splitMinOrder)}.
        </p>
      )}

      <Card>
        <CardContent className="grid gap-2 p-6">
          <h2 className="font-semibold">Resumen</h2>
          <div className="flex justify-between text-sm"><span>Total del pedido</span><span className="font-semibold">{formatUsd(totalFinal)}</span></div>
          {paymentPlan === 'split_50_50' ? (
            <>
              <div className="flex justify-between border-t pt-2 text-sm">
                <span>A pagar ahora (50%)</span>
                <span className="font-bold text-primary">{formatUsd(halfFinal)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>En bolívares</span><span>{formatBsd(halfFinal * rate.effective)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Al llegar a VE (50%)</span><span>{formatUsd(halfFinal)}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between border-t pt-2 text-sm">
                <span>A pagar ahora</span>
                <span className="font-bold text-primary">{formatUsd(totalFinal)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>En bolívares</span><span>{formatBsd(totalFinal * rate.effective)}</span>
              </div>
            </>
          )}
          <div className="text-xs text-muted-foreground">Tipo de cambio: Bs. {rate.base.toFixed(2)} + {rate.surcharge_percent}% = Bs. {rate.effective.toFixed(2)}/USD</div>
        </CardContent>
      </Card>

      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? 'Creando orden…' : 'Continuar al pago'}
      </Button>
    </form>
  );
}
