'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatUsd, formatBsd } from '@/lib/utils/format';

type Method = 'pago_movil' | 'transferencia' | 'stripe';

export function PayOrderForm({
  order,
  paymentAccounts,
  amountUsd,
  amountBs,
  sequence = 1,
}: {
  order: any;
  paymentAccounts: any[];
  amountUsd?: number;
  amountBs?: number;
  sequence?: 1 | 2;
}) {
  const payUsd = amountUsd ?? Number(order.total_usd);
  const payBs = amountBs ?? Number(order.total_bs);
  const router = useRouter();
  const [method, setMethod] = useState<Method>('pago_movil');
  const [proof, setProof] = useState({ bank: '', phone: '', date: '', reference: '' });
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const accounts = paymentAccounts.filter((a: any) => a.method_type === method);
  const isManual = method === 'pago_movil' || method === 'transferencia';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      setErr(null);
      const res = await fetch(`/api/orders/${order.id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payment_method: method,
          payment_proof: isManual ? proof : null,
          sequence,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setErr(data.error ?? 'Error'); return; }
      if (data.redirect_url) { window.location.href = data.redirect_url; return; }
      router.push(`/dashboard/orders/${order.id}`);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <Card>
        <CardContent className="grid gap-2 p-6">
          <h2 className="font-semibold">Resumen</h2>
          <div className="flex justify-between text-sm text-muted-foreground"><span>Total de la orden</span><span>{formatUsd(Number(order.total_usd))}</span></div>
          {order.payment_plan === 'split_50_50' && (
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Plan</span><span>Pago en 2 partes ({sequence === 1 ? 'parte 1 de 2' : 'parte 2 de 2'})</span>
            </div>
          )}
          <div className="flex justify-between border-t pt-2 font-bold"><span>A pagar ahora</span><span>{formatUsd(payUsd)}</span></div>
          <div className="flex justify-between text-sm text-muted-foreground"><span>En bolívares</span><span>{formatBsd(payBs)}</span></div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 p-6">
          <h2 className="font-semibold">Método de pago</h2>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {(['pago_movil', 'transferencia', 'stripe'] as Method[]).map((m) => (
              <label key={m} className={`cursor-pointer rounded-md border p-3 text-center text-sm ${method === m ? 'border-primary ring-2 ring-primary' : 'border-border'}`}>
                <input type="radio" name="method" value={m} className="sr-only" checked={method === m} onChange={() => setMethod(m)} />
                {m === 'pago_movil' ? 'Pago Móvil' : m === 'transferencia' ? 'Transferencia' : 'Tarjeta'}
              </label>
            ))}
          </div>

          {isManual && (
            <>
              {accounts.length === 0 ? (
                <Alert variant="warning"><AlertDescription>No hay cuentas configuradas para este método. Contacta al administrador.</AlertDescription></Alert>
              ) : (
                <div className="rounded-md bg-muted p-3 text-sm">
                  <p className="mb-1 font-medium">Datos para realizar el pago</p>
                  {accounts.map((a: any) => (
                    <div key={a.id} className="py-1">
                      <div><strong>Banco:</strong> {a.bank}</div>
                      <div><strong>{method === 'pago_movil' ? 'Teléfono' : 'Cuenta'}:</strong> {a.account_number}</div>
                      <div><strong>{method === 'pago_movil' ? 'Cédula/RIF' : 'RIF'}:</strong> {a.id_number}</div>
                      <div><strong>Titular:</strong> {a.holder_name}</div>
                    </div>
                  ))}
                </div>
              )}

              <h3 className="font-medium">Comprobante de pago</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5"><Label>Banco origen</Label><Input required value={proof.bank} onChange={(e) => setProof({ ...proof, bank: e.target.value })} /></div>
                <div className="grid gap-1.5"><Label>Teléfono origen</Label><Input required value={proof.phone} onChange={(e) => setProof({ ...proof, phone: e.target.value })} /></div>
                <div className="grid gap-1.5"><Label>Fecha</Label><Input required type="date" value={proof.date} onChange={(e) => setProof({ ...proof, date: e.target.value })} /></div>
                <div className="grid gap-1.5"><Label>Últimos 6 dígitos referencia</Label><Input required maxLength={6} value={proof.reference} onChange={(e) => setProof({ ...proof, reference: e.target.value })} /></div>
              </div>
            </>
          )}

          {method === 'stripe' && <Alert variant="info"><AlertDescription>Serás redirigido a Stripe para ingresar los datos de tu tarjeta.</AlertDescription></Alert>}
        </CardContent>
      </Card>

      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? 'Procesando…' : 'Confirmar pago'}</Button>
    </form>
  );
}
