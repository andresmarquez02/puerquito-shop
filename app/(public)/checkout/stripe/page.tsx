import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSettings } from '@/lib/supabase/settings';
import { StripeCheckout } from '@/components/checkout/stripe-checkout';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ order?: string; cs?: string }>;
}

export default async function StripeCheckoutPage({ searchParams }: Props) {
  const { order, cs } = await searchParams;
  if (!order || !cs) redirect('/dashboard/orders');

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirect_to=/checkout/stripe?order=${order}&cs=${cs}`);

  const { data: orderRow } = await supabase
    .from('orders')
    .select('id, total_usd, total_bs, user_id')
    .eq('id', order)
    .eq('user_id', user.id)
    .maybeSingle();
  if (!orderRow) redirect('/dashboard/orders');

  const { stripe_publishable_key } = await getSettings(['stripe_publishable_key']);
  const pk = stripe_publishable_key || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
  if (!pk) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <h1 className="font-serif text-2xl">Stripe no está configurado</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Falta la publishable key. Contacta al administrador.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="mb-2 font-serif text-2xl tracking-tight">Pagar con tarjeta</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Orden #{order.slice(0, 8)} — total ${Number(orderRow.total_usd).toFixed(2)} USD
      </p>
      <StripeCheckout
        publishableKey={pk}
        clientSecret={cs}
        orderId={order}
      />
    </div>
  );
}
