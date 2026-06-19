import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

const ALLOWED_FROM = new Set(['entrega_nacional', 'en_camino']);

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'no-auth' }, { status: 401 });

  const { id } = await params;
  const admin = createAdminClient();
  const { data: order } = await admin
    .from('orders').select('*').eq('id', id).eq('user_id', user.id).single();
  if (!order) return NextResponse.json({ error: 'not-found' }, { status: 404 });
  if (!ALLOWED_FROM.has(order.status)) {
    return NextResponse.json({ error: 'La orden no está lista para marcarse como recibida.' }, { status: 400 });
  }

  await admin.from('orders').update({
    status: 'entregado',
    updated_at: new Date().toISOString(),
  }).eq('id', id);

  const { data: profile } = await admin
    .from('profiles').select('full_name, phone, email').eq('id', user.id).single();
  sendN8nWebhook({
    event: 'received_by_customer',
    order_id: id,
    user_name: profile?.full_name ?? '',
    user_phone: profile?.phone ?? '',
    user_email: profile?.email ?? undefined,
    status: 'entregado',
    total_usd: Number(order.total_usd),
    total_bs: Number(order.total_bs),
    products: [],
    message: `${profile?.full_name ?? 'El cliente'} marcó la orden #${id.slice(0, 8)} como recibida.`,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
