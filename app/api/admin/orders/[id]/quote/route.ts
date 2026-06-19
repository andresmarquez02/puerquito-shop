import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id } = await params;
  const { shipping_usd, admin_notes } = await req.json();
  const shipping = Number(shipping_usd);
  if (!Number.isFinite(shipping) || shipping < 0) {
    return NextResponse.json({ error: 'shipping_usd inválido' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: existing, error: fetchErr } = await admin
    .from('orders').select('*, profiles(full_name, phone, email)').eq('id', id).single();
  if (fetchErr || !existing) return NextResponse.json({ error: 'not-found' }, { status: 404 });

  const subtotal = Number(existing.subtotal_usd) - Number(existing.discount_usd ?? 0);
  const total_usd = Number((subtotal + shipping).toFixed(2));
  const total_bs = Number((total_usd * Number(existing.exchange_rate_used)).toFixed(2));

  const { data: updated, error } = await admin
    .from('orders').update({
      shipping_usd: shipping,
      total_usd,
      total_bs,
      status: 'pendiente_pago',
      admin_notes: admin_notes ?? existing.admin_notes,
      shipping_quoted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }).eq('id', id).select('*, profiles(full_name, phone)').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: items } = await admin.from('order_items').select('title, quantity').eq('order_id', id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

  sendN8nWebhook({
    event: 'shipping_quote_sent',
    order_id: id,
    user_name: updated.profiles?.full_name ?? '',
    user_phone: updated.profiles?.phone ?? '',
    status: 'pendiente_pago',
    total_usd,
    total_bs,
    subtotal_usd: Number(existing.subtotal_usd),
    shipping_usd: shipping,
    products: (items ?? []).map((i: any) => `${i.title} x${i.quantity}`),
    pay_url: `${siteUrl}/dashboard/orders/${id}/pay`,
    message: `Tu pedido #${id.slice(0, 8)} ya tiene cotización de envío. Total: $${total_usd} (Bs. ${total_bs}). Paga aquí: ${siteUrl}/dashboard/orders/${id}/pay`,
  }).catch(() => {});

  return NextResponse.json({ ok: true, total_usd, total_bs });
}
