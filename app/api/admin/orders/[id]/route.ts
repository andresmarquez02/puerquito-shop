import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendN8nWebhook } from '@/lib/notifications/webhook';

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return null;
  return user;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ok = await requireAdmin();
  if (!ok) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { id } = await params;
  const { status } = await req.json();

  const admin = createAdminClient();
  const { data: order } = await admin.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id).select('*, profiles(full_name, phone, email)').single();
  if (order) {
    sendN8nWebhook({
      event: 'order_status_changed',
      order_id: order.id,
      user_name: order.profiles?.full_name ?? '',
      user_phone: order.profiles?.phone ?? '',
      user_email: order.profiles?.email ?? undefined,
      status,
      total_usd: Number(order.total_usd),
      total_bs: Number(order.total_bs),
      products: [],
      message: messageForStatus(status, order.id),
    }).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}

function messageForStatus(status: string, orderId: string): string {
  const short = orderId.slice(0, 8);
  switch (status) {
    case 'en_proceso':
      return `Ya estamos comprando los productos de tu pedido #${short}.`;
    case 'en_casillero_miami':
      return `Tu pedido #${short} llegó al casillero en Miami. Pronto saldrá hacia Venezuela.`;
    case 'en_transito_ve':
      return `Tu pedido #${short} está en tránsito hacia Venezuela.`;
    case 'en_venezuela':
      return `¡Tu pedido #${short} ya llegó a Venezuela! Pronto coordinamos la entrega.`;
    case 'entrega_nacional':
      return `Tu pedido #${short} salió en envío nacional. Te llegará a la dirección indicada.`;
    case 'en_camino':
      return `Tu pedido #${short} va en camino a tu dirección.`;
    case 'entregado':
      return `Tu pedido #${short} fue marcado como entregado. ¡Gracias por comprar con Puerquito!`;
    case 'cancelada':
      return `Tu pedido #${short} fue cancelado. Si tienes dudas, contáctanos.`;
    default:
      return `Tu pedido #${short} cambió a estado: ${status.replace(/_/g, ' ')}.`;
  }
}
