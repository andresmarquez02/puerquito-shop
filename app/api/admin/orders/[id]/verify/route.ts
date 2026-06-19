import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { id } = await params;
  const admin = createAdminClient();
  const { data: order } = await admin.from('orders').select('*').eq('id', id).single();
  if (!order) return NextResponse.json({ error: 'not-found' }, { status: 404 });

  const isFinalVerify = order.status === 'pendiente_verificacion_final';
  const sequence = isFinalVerify ? 2 : 1;

  // Mark the corresponding order_payments row as verified
  await admin.from('order_payments').update({
    status: 'verificado',
    verified_at: new Date().toISOString(),
    verified_by: user!.id,
  }).eq('order_id', id).eq('sequence', sequence);

  // Recompute amount_paid from verified payments for integrity
  const { data: payments } = await admin.from('order_payments')
    .select('amount_usd,status').eq('order_id', id);
  const paidTotal = (payments ?? [])
    .filter((p) => p.status === 'verificado')
    .reduce((s, p) => s + Number(p.amount_usd), 0);

  const nextStatus = isFinalVerify ? 'entrega_nacional' : 'en_proceso';

  await admin.from('orders').update({
    payment_status: 'pagado',
    status: nextStatus,
    amount_paid_usd: paidTotal,
    updated_at: new Date().toISOString(),
  }).eq('id', id);

  const { data: customerProfile } = await admin
    .from('profiles').select('full_name, phone, email').eq('id', order.user_id).single();
  const verifiedPayment = (payments ?? []).find((p: any) => p.sequence === sequence);
  sendN8nWebhook({
    event: 'payment_verified',
    order_id: id,
    user_name: customerProfile?.full_name ?? '',
    user_phone: customerProfile?.phone ?? '',
    user_email: customerProfile?.email ?? undefined,
    status: nextStatus,
    total_usd: Number(order.total_usd),
    total_bs: Number(order.total_bs),
    products: [],
    payment_sequence: sequence as 1 | 2,
    amount_paid_usd: verifiedPayment ? Number(verifiedPayment.amount_usd) : undefined,
    message: isFinalVerify
      ? `Tu pago final fue verificado. Coordinaremos la entrega nacional de tu pedido #${id.slice(0, 8)}.`
      : `Tu pago fue verificado. Ya estamos comprando los productos de tu pedido #${id.slice(0, 8)}.`,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
