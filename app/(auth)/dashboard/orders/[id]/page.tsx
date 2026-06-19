import { notFound } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatUsd, formatBsd, formatDate, orderStatusLabel, paymentStatusLabel, paymentMethodLabel } from '@/lib/utils/format';
import { ShippingAddressCard } from '@/components/orders/shipping-address';
import { MarkReceivedButton } from '@/components/orders/mark-received-button';
import Link from 'next/link';
import { Clock, CreditCard, Truck, PackageCheck } from 'lucide-react';

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: order } = await supabase.from('orders').select('*').eq('id', id).eq('user_id', user!.id).maybeSingle();
  if (!order) notFound();
  const [{ data: items }, { data: payments }] = await Promise.all([
    supabase.from('order_items').select('*').eq('order_id', order.id),
    supabase.from('order_payments').select('*').eq('order_id', order.id).order('sequence'),
  ]);

  const isSplit = order.payment_plan === 'split_50_50';
  const totalUsd = Number(order.total_usd);
  const amountPaid = Number(order.amount_paid_usd ?? 0);
  const amountDue = Math.max(0, totalUsd - amountPaid);
  const progressPct = totalUsd > 0 ? Math.min(100, (amountPaid / totalUsd) * 100) : 0;

  return (
    <div className="grid gap-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Orden #{order.id.slice(0, 8)}</h1>
        <Badge variant="secondary">{orderStatusLabel(order.status)}</Badge>
      </div>

      {order.status === 'awaiting_shipping_quote' && (
        <div className="flex items-start gap-3 rounded-[14px] border-[1.5px] border-[hsl(var(--brand-3))] bg-[hsl(var(--brand-3)/0.25)] p-4">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[hsl(var(--brand-6))]" />
          <div className="text-sm">
            <p className="font-semibold">Esperando cotización de envío</p>
            <p className="text-muted-foreground">Estamos calculando el costo de envío. Te enviaremos un WhatsApp con el total cuando esté listo.</p>
          </div>
        </div>
      )}

      {(order.status === 'entrega_nacional' || order.status === 'en_camino') && (
        <div className="flex flex-col gap-3 rounded-[14px] border-[1.5px] border-primary bg-[hsl(var(--brand-2)/0.25)] p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <p className="font-semibold">¿Ya recibiste tu pedido?</p>
              <p className="text-muted-foreground">Confírmanos para cerrar la orden.</p>
            </div>
          </div>
          <MarkReceivedButton orderId={order.id} />
        </div>
      )}

      {(order.status === 'pendiente_pago' || order.status === 'pendiente_pago_final') && (
        <div className="flex flex-col gap-3 rounded-[14px] border-[1.5px] border-primary bg-[hsl(var(--brand-2)/0.25)] p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="text-sm">
              <p className="font-semibold">
                {order.status === 'pendiente_pago_final'
                  ? `Pago final pendiente — ${formatUsd(totalUsd / 2)}`
                  : isSplit
                    ? `Primer pago — ${formatUsd(totalUsd / 2)} (50%)`
                    : `Cotización lista — Total ${formatUsd(totalUsd)}`}
              </p>
              <p className="text-muted-foreground">
                {order.status === 'pendiente_pago_final'
                  ? 'Tu producto ya llegó a Venezuela. Completa el pago para coordinar la entrega.'
                  : isSplit
                    ? 'Pagas ahora el 50% y el 50% restante cuando el producto llegue a Venezuela.'
                    : 'Completa tu pago para procesar la compra.'}
              </p>
            </div>
          </div>
          <Link href={`/dashboard/orders/${order.id}/pay`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-95">
            <CreditCard className="h-4 w-4" /> Pagar ahora
          </Link>
        </div>
      )}

      {isSplit && (
        <Card><CardContent className="grid gap-3 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Plan de pago 50/50</h2>
            <span className="text-xs text-muted-foreground">
              {formatUsd(amountPaid)} de {formatUsd(totalUsd)}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className={`rounded-lg border p-3 ${(payments ?? []).find((p) => p.sequence === 1)?.status === 'verificado' ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <p className="font-semibold">Parte 1 · 50%</p>
              <p className="text-muted-foreground">
                {(payments ?? []).find((p) => p.sequence === 1)?.status === 'verificado' ? 'Pagado ✓' : (payments ?? []).find((p) => p.sequence === 1) ? 'En verificación' : 'Pendiente'}
              </p>
            </div>
            <div className={`rounded-lg border p-3 ${(payments ?? []).find((p) => p.sequence === 2)?.status === 'verificado' ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <p className="font-semibold">Parte 2 · 50%</p>
              <p className="text-muted-foreground">
                {(payments ?? []).find((p) => p.sequence === 2)?.status === 'verificado' ? 'Pagado ✓' : (payments ?? []).find((p) => p.sequence === 2) ? 'En verificación' : amountDue > 0 ? `Al llegar a VE (${formatUsd(totalUsd / 2)})` : 'Pendiente'}
              </p>
            </div>
          </div>
        </CardContent></Card>
      )}

      <Card><CardContent className="grid gap-2 p-6">
        <div className="flex justify-between text-sm"><span>Fecha</span><span>{formatDate(order.created_at)}</span></div>
        <div className="flex justify-between text-sm"><span>Método de pago</span><span>{paymentMethodLabel(order.payment_method)}</span></div>
        <div className="flex justify-between text-sm"><span>Estado del pago</span><span>{paymentStatusLabel(order.payment_status)}</span></div>
      </CardContent></Card>

      <Card><CardContent className="p-6">
        <h2 className="mb-3 font-semibold">Productos</h2>
        <div className="flex flex-col gap-3">
          {(items ?? []).map((it) => (
            <div key={it.id} className="flex gap-3">
              <div className="relative h-16 w-16 shrink-0 rounded bg-muted">
                {it.image_url && <Image src={it.image_url} alt="" fill unoptimized className="object-contain p-1" />}
              </div>
              <div className="flex-1">
                <p className="line-clamp-2 text-sm">{it.title}</p>
                <p className="text-xs text-muted-foreground">{it.quantity} × {formatUsd(Number(it.price_usd))}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent></Card>

      <Card><CardContent className="grid gap-2 p-6">
        <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatUsd(Number(order.subtotal_usd))}</span></div>
        <div className="flex justify-between text-sm"><span>Envío</span><span>{order.status === 'awaiting_shipping_quote' ? 'Pendiente de cotizar' : formatUsd(Number(order.shipping_usd))}</span></div>
        {Number(order.discount_usd) > 0 && <div className="flex justify-between text-sm"><span>Descuento</span><span>-{formatUsd(Number(order.discount_usd))}</span></div>}
        <div className="flex justify-between border-t pt-2 font-bold"><span>Total</span><span>{formatUsd(Number(order.total_usd))}</span></div>
        <div className="flex justify-between text-sm text-muted-foreground"><span>En bolívares</span><span>{formatBsd(Number(order.total_bs))}</span></div>
      </CardContent></Card>

      {order.shipping_address && (
        <Card><CardContent className="p-6">
          <h2 className="mb-3 font-semibold">Entrega</h2>
          <ShippingAddressCard address={order.shipping_address as any} />
        </CardContent></Card>
      )}
    </div>
  );
}
