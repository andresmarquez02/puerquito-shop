import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getEffectiveRate } from '@/lib/exchange-rate';
import { CheckoutForm } from '@/components/checkout/checkout-form';
import { calculateFinalPrices, getPricingConfig } from '@/lib/pricing/final-price';

export default async function CheckoutPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?redirect_to=/checkout');

  const [{ data: items }, { data: profile }] = await Promise.all([
    supabase.from('cart_items').select('*').eq('user_id', user.id),
    supabase.from('profiles').select('*').eq('id', user.id).single(),
  ]);
  if (!items || items.length === 0) redirect('/cart');

  const rate = await getEffectiveRate();
  const pricingCfg = await getPricingConfig();
  const breakdowns = await calculateFinalPrices(
    items.map((it) => ({ priceUsd: Number(it.price_usd), weightG: it.weight_g != null ? Number(it.weight_g) : null })),
  );
  const totalFinal = breakdowns.reduce((s, b, i) => s + b.final_usd * items[i].quantity, 0);
  const splitAvailable = pricingCfg.splitEnabled && totalFinal >= pricingCfg.splitMinOrderUsd;

  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
      <CheckoutForm
        items={items}
        profile={profile}
        rate={rate}
        totalFinal={totalFinal}
        splitAvailable={splitAvailable}
        splitMinOrder={pricingCfg.splitMinOrderUsd}
      />
    </div>
  );
}
