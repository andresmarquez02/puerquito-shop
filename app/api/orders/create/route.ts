import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'no-auth' }, { status: 401 });

  const body = await req.json();
  const { items, address, subtotal_usd, exchange_rate_used, customer_notes, payment_plan } = body;
  const plan: 'full' | 'split_50_50' = payment_plan === 'split_50_50' ? 'split_50_50' : 'full';
  if (!items?.length) return NextResponse.json({ error: 'Carrito vacío' }, { status: 400 });
  if (!address?.full_name || !address?.phone || !address?.address) {
    return NextResponse.json({ error: 'Dirección incompleta' }, { status: 400 });
  }

  const admin = createAdminClient();

  // Shipping is quoted manually by admin; on creation total = subtotal
  const total_usd = Number(subtotal_usd);
  const total_bs = total_usd * Number(exchange_rate_used);

  const { data: order, error } = await admin
    .from('orders').insert({
      user_id: user.id,
      status: 'pendiente_pago',
      payment_method: null,
      payment_status: 'pendiente',
      subtotal_usd, shipping_usd: 0, discount_usd: 0,
      total_usd, total_bs, exchange_rate_used,
      shipping_address: address,
      customer_notes: customer_notes ?? null,
      payment_plan: plan,
      amount_paid_usd: 0,
    }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await admin.from('order_items').insert(items.map((it: any) => ({
    order_id: order.id,
    product_id: it.product_id,
    product_source: it.product_source,
    title: it.title,
    image_url: it.image_url,
    price_usd: it.price_usd,
    quantity: it.quantity,
    subtotal_usd: Number(it.price_usd) * Number(it.quantity),
  })));

  const { data: profile } = await admin.from('profiles').select('full_name, phone, email').eq('id', user.id).single();
  sendN8nWebhook({
    event: 'order_created',
    order_id: order.id,
    user_name: profile?.full_name ?? '',
    user_phone: profile?.phone ?? '',
    user_email: profile?.email ?? undefined,
    status: 'pendiente_pago',
    total_usd,
    total_bs,
    products: items.map((i: any) => `${i.title} x${i.quantity}`),
    message: `Nueva orden #${order.id.slice(0, 8)} — esperando pago.`,
  }).catch(() => {});

  return NextResponse.json({ order_id: order.id });
}
