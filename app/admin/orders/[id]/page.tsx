import { notFound } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatUsd, formatBsd, formatDate, orderStatusLabel, paymentStatusLabel, paymentMethodLabel } from '@/lib/utils/format';
import { AdminOrderActions } from '@/components/admin/order-actions';
import { ShippingAddressCard } from '@/components/orders/shipping-address';
import { QuoteShipping } from '@/components/admin/quote-shipping';

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: order } = await supabase.from('orders').select('*, profiles(full_name, email, phone)').eq('id', id).maybeSingle();
  if (!order) notFound();
  const { data: items } = await supabase.from('order_items').select('*').eq('order_id', id);

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Orden #{order.id.slice(0, 8)}</h1>
        <Badge>{orderStatusLabel(order.status)}</Badge>
      </div>

      <Card><CardContent className="grid gap-2 p-6 text-sm">
        <div><strong>Cliente:</strong> {order.profiles?.full_name} ({order.profiles?.email})</div>
        <div><strong>Teléfono:</strong> {order.profiles?.phone}</div>
        <div><strong>Fecha:</strong> {formatDate(order.created_at)}</div>
        <div><strong>Método:</strong> {paymentMethodLabel(order.payment_method)} — estado: <strong>{paymentStatusLabel(order.payment_status)}</strong></div>
      </CardContent></Card>

      {order.shipping_address && (
        <Card><CardContent className="p-6">
          <h2 className="mb-3 font-semibold">Entrega</h2>
          <ShippingAddressCard address={order.shipping_address as any} />
        </CardContent></Card>
      )}

      {order.payment_proof && (
        <Card><CardContent className="p-6">
          <h2 className="mb-2 font-semibold">Comprobante de pago</h2>
          <pre className="overflow-x-auto rounded bg-muted p-3 text-xs">{JSON.stringify(order.payment_proof, null, 2)}</pre>
        </CardContent></Card>
      )}

      <Card><CardContent className="p-6">
        <h2 className="mb-3 font-semibold">Productos</h2>
        {(items ?? []).map((it: any) => (
          <div key={it.id} className="flex gap-3 py-2">
            <div className="relative h-16 w-16 shrink-0 rounded bg-muted">
              {it.image_url && <Image src={it.image_url} alt="" fill unoptimized className="object-contain p-1" />}
            </div>
            <div className="flex-1">
              <p className="line-clamp-2 text-sm">{it.title}</p>
              <p className="text-xs text-muted-foreground">{it.quantity} × {formatUsd(Number(it.price_usd))} · {it.product_source}</p>
            </div>
          </div>
        ))}
      </CardContent></Card>

      <Card><CardContent className="grid gap-1 p-6 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatUsd(Number(order.subtotal_usd))}</span></div>
        <div className="flex justify-between"><span>Envío</span><span>{order.shipping_usd ? formatUsd(Number(order.shipping_usd)) : 'Cobro a destino'}</span></div>
        <div className="flex justify-between font-bold"><span>Total</span><span>{formatUsd(Number(order.total_usd))} / {formatBsd(Number(order.total_bs))}</span></div>
      </CardContent></Card>

      <QuoteShipping order={order} />
      <AdminOrderActions order={order} />
    </div>
  );
}
