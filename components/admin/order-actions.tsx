'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';

const STATUSES = [
  'awaiting_shipping_quote',
  'pendiente_pago',
  'pendiente_verificacion',
  'en_proceso',
  'en_casillero_miami',
  'en_transito_ve',
  'en_venezuela',
  'pendiente_pago_final',
  'pendiente_verificacion_final',
  'entrega_nacional',
  'en_camino',
  'entregado',
  'cancelada',
];

export function AdminOrderActions({ order }: { order: any }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [pending, start] = useTransition();

  function updateStatus() {
    start(async () => {
      await fetch(`/api/admin/orders/${order.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      router.refresh();
    });
  }

  function verifyPayment() {
    start(async () => {
      await fetch(`/api/admin/orders/${order.id}/verify`, { method: 'POST' });
      router.refresh();
    });
  }

  return (
    <Card><CardContent className="flex flex-wrap items-end gap-3 p-6">
      <div className="grid gap-1.5">
        <label className="text-sm font-medium">Cambiar estado</label>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>
      <Button onClick={updateStatus} disabled={pending}>Guardar estado</Button>
      {order.payment_status === 'pendiente_verificacion' && (
        <Button variant="outline" onClick={verifyPayment} disabled={pending}>Verificar pago</Button>
      )}
    </CardContent></Card>
  );
}
