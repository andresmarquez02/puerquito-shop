import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PayOrderForm } from '@/components/checkout/pay-order-form';

export default async function PayOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirect_to=/dashboard/orders/${id}/pay`);

  const [{ data: order }, { data: paymentAccounts }] = await Promise.all([
    supabase.from('orders').select('*').eq('id', id).eq('user_id', user.id).maybeSingle(),
    supabase.from('payment_methods').select('*').eq('is_active', true).order('sort_order'),
  ]);
  if (!order) notFound();
  const isFirstPayment = order.status === 'pendiente_pago';
  const isFinalPayment = order.status === 'pendiente_pago_final';
  if (!isFirstPayment && !isFinalPayment) {
    redirect(`/dashboard/orders/${id}`);
  }

  const isSplit = order.payment_plan === 'split_50_50';
  const totalUsd = Number(order.total_usd);
  const amountPaid = Number(order.amount_paid_usd ?? 0);
  const amountToPayUsd = isSplit ? totalUsd / 2 : (totalUsd - amountPaid);
  const amountToPayBs = amountToPayUsd * Number(order.exchange_rate_used);
  const sequence = isFinalPayment ? 2 : 1;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 font-serif text-3xl tracking-tight">
        {isFinalPayment ? 'Pago final' : 'Completar pago'}
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Orden #{order.id.slice(0, 8)} · {isSplit && isFirstPayment ? 'Primer pago (50%)' : isFinalPayment ? 'Segundo pago (50%) — producto llegó a Venezuela' : 'Pago único'}
      </p>
      <PayOrderForm
        order={order}
        paymentAccounts={paymentAccounts ?? []}
        amountUsd={amountToPayUsd}
        amountBs={amountToPayBs}
        sequence={sequence}
      />
    </div>
  );
}
