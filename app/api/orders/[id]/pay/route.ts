import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createStripePaymentIntent } from '@/lib/payments/stripe';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

type Method = 'pago_movil' | 'transferencia' | 'stripe';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'no-auth' }, { status: 401 });

  const { id } = await params;
  const { payment_method, payment_proof, sequence = 1 } = await req.json() as {
    payment_method: Method; payment_proof?: any; sequence?: 1 | 2;
  };

  const admin = createAdminClient();
  const { data: order } = await admin
    .from('orders').select('*').eq('id', id).eq('user_id', user.id).single();
  if (!order) return NextResponse.json({ error: 'not-found' }, { status: 404 });

  const isFirstPayment = order.status === 'pendiente_pago';
  const isFinalPayment = order.status === 'pendiente_pago_final';
  if (!isFirstPayment && !isFinalPayment) {
    return NextResponse.json({ error: 'La orden no está lista para pagar' }, { status: 400 });
  }
  if (isFinalPayment && sequence !== 2) {
    return NextResponse.json({ error: 'Secuencia incorrecta' }, { status: 400 });
  }

  const isManual = payment_method === 'pago_movil' || payment_method === 'transferencia';
  if (isManual && !payment_proof) {
    return NextResponse.json({ error: 'Comprobante requerido' }, { status: 400 });
  }

  const isSplit = order.payment_plan === 'split_50_50';
  const totalUsd = Number(order.total_usd);
  const rate = Number(order.exchange_rate_used);
  const amountUsd = isSplit ? totalUsd / 2 : totalUsd;
  const amountBs = amountUsd * rate;

  const newOrderStatus = isFinalPayment
    ? (isManual ? 'pendiente_verificacion_final' : 'entrega_nacional')
    : isSplit
      ? (isManual ? 'pendiente_verificacion' : 'en_proceso')
      : (isManual ? 'pendiente_verificacion' : 'en_proceso');

  await admin.from('order_payments').upsert({
    order_id: id,
    sequence,
    amount_usd: amountUsd,
    amount_bs: amountBs,
    exchange_rate: rate,
    payment_method,
    payment_proof: isManual ? payment_proof : null,
    status: isManual ? 'pendiente' : 'verificado',
    paid_at: new Date().toISOString(),
    verified_at: isManual ? null : new Date().toISOString(),
  }, { onConflict: 'order_id,sequence' });

  const newAmountPaid = !isManual
    ? Number(order.amount_paid_usd ?? 0) + amountUsd
    : Number(order.amount_paid_usd ?? 0);

  await admin.from('orders').update({
    payment_method,
    payment_proof: isManual ? payment_proof : null,
    status: newOrderStatus,
    amount_paid_usd: newAmountPaid,
    updated_at: new Date().toISOString(),
  }).eq('id', id);

  if (isFirstPayment) {
    await admin.from('cart_items').delete().eq('user_id', user.id);
  }

  if (isManual) {
    const { data: profile } = await admin.from('profiles').select('full_name, phone, email').eq('id', user.id).single();
    const { data: items } = await admin.from('order_items').select('title, quantity').eq('order_id', id);
    sendN8nWebhook({
      event: 'order_paid',
      order_id: id,
      user_name: profile?.full_name ?? '',
      user_phone: profile?.phone ?? '',
      user_email: profile?.email ?? undefined,
      status: newOrderStatus,
      total_usd: Number(order.total_usd),
      total_bs: Number(order.total_bs),
      products: (items ?? []).map((i: any) => `${i.title} x${i.quantity}`),
      payment_method,
      amount_paid_usd: amountUsd,
      amount_paid_bs: amountBs,
      payment_sequence: sequence,
      message: `Orden #${id.slice(0, 8)} — ${profile?.full_name ?? 'cliente'} subió comprobante de ${payment_method} por $${amountUsd.toFixed(2)} (${sequence === 2 ? 'parte 2 de 2' : isSplit ? 'parte 1 de 2' : 'pago único'}).`,
    }).catch(() => {});
  }

  if (payment_method === 'stripe') {
    try {
      const pi = await createStripePaymentIntent(amountUsd, { order_id: id, user_id: user.id, sequence: String(sequence) });
      return NextResponse.json({ redirect_url: `/checkout/stripe?order=${id}&cs=${pi.client_secret}` });
    } catch (e: any) {
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
