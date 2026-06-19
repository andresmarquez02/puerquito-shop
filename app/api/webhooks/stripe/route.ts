import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getStripe } from '@/lib/payments/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

export async function POST(req: Request) {
  const stripe = await getStripe();
  if (!stripe) return NextResponse.json({ error: 'stripe no configurado' }, { status: 400 });
  const sig = req.headers.get('stripe-signature')!;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = secret ? stripe.webhooks.constructEvent(body, sig, secret) : (JSON.parse(body) as Stripe.Event);
  } catch (e: any) {
    return NextResponse.json({ error: `webhook invalid: ${e.message}` }, { status: 400 });
  }

  const admin = createAdminClient();
  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent;
    const orderId = pi.metadata.order_id;
    const sequence = (pi.metadata.sequence === '2' ? 2 : 1) as 1 | 2;
    if (orderId) {
      await admin.from('orders').update({ payment_status: 'pagado', status: 'en_proceso' }).eq('id', orderId);

      const { data: order } = await admin
        .from('orders')
        .select('total_usd, total_bs, exchange_rate_used, user_id')
        .eq('id', orderId)
        .single();
      if (order) {
        const { data: profile } = await admin
          .from('profiles').select('full_name, phone, email').eq('id', order.user_id).single();
        const { data: items } = await admin
          .from('order_items').select('title, quantity').eq('order_id', orderId);
        const amountUsd = pi.amount / 100;
        const amountBs = amountUsd * Number(order.exchange_rate_used);
        sendN8nWebhook({
          event: 'order_paid',
          order_id: orderId,
          user_name: profile?.full_name ?? '',
          user_phone: profile?.phone ?? '',
          user_email: profile?.email ?? undefined,
          status: 'en_proceso',
          total_usd: Number(order.total_usd),
          total_bs: Number(order.total_bs),
          products: (items ?? []).map((i: any) => `${i.title} x${i.quantity}`),
          payment_method: 'stripe',
          amount_paid_usd: amountUsd,
          amount_paid_bs: amountBs,
          payment_sequence: sequence,
          message: `Orden #${orderId.slice(0, 8)} — ${profile?.full_name ?? 'cliente'} pagó $${amountUsd.toFixed(2)} con Stripe (confirmado).`,
        }).catch(() => {});
      }
    }
  }
  return NextResponse.json({ received: true });
}
