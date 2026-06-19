import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { getEffectiveRate } from '@/lib/exchange-rate';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PriceDisplay } from '@/components/price-display';
import { CartRow } from '@/components/cart/cart-row';
import { CouponForm } from '@/components/cart/coupon-form';
import { formatUsd, formatBsd } from '@/lib/utils/format';
import { calculateFinalPrices, getPricingConfig } from '@/lib/pricing/final-price';

export default async function CartPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <h1 className="mb-4 text-2xl font-bold">Tu carrito</h1>
        <p className="mb-4 text-muted-foreground">Ingresa para ver tu carrito guardado, o sigue navegando como invitado.</p>
        <Button asChild><Link href="/login?redirect_to=/cart">Iniciar sesión</Link></Button>
      </div>
    );
  }

  const { data: items, error: itemsError } = await supabase.from('cart_items').select('*').eq('user_id', user.id).order('added_at');
  if (itemsError) console.error('[cart-page] error cargando items:', itemsError);
  console.log('[cart-page] user', user.id, 'items count', items?.length ?? 0);
  const rate = await getEffectiveRate().catch(() => ({ effective: 0, base: 0, surcharge_percent: 0, source: '', stale: true }));

  const breakdowns = await calculateFinalPrices(
    (items ?? []).map((it) => ({ priceUsd: Number(it.price_usd), weightG: it.weight_g != null ? Number(it.weight_g) : null })),
  );
  const pricingCfg = await getPricingConfig();
  const lineTotals = (items ?? []).map((it, i) => breakdowns[i].final_usd * it.quantity);
  const totalFinal = lineTotals.reduce((a, b) => a + b, 0);
  const totalBs = totalFinal * rate.effective;
  const belowMin = totalFinal < pricingCfg.minOrderUsd;

  if (!items || items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <h1 className="mb-4 text-2xl font-bold">Tu carrito está vacío</h1>
        <Button asChild><Link href="/search">Explorar productos</Link></Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_360px]">
      <section className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Tu carrito</h1>
        {items.map((it, i) => <CartRow key={it.id} item={it} effectiveRate={rate.effective} finalPriceUsd={breakdowns[i].final_usd} />)}
      </section>

      <aside>
        <Card>
          <CardContent className="flex flex-col gap-4 p-6">
            <h2 className="font-semibold">Resumen</h2>
            <CouponForm />
            <div className="flex justify-between text-sm">
              <span>Total (incluye envío a VE)</span>
              <span className="font-semibold">{formatUsd(totalFinal)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>En bolívares</span>
              <span>{formatBsd(totalBs)}</span>
            </div>
            {belowMin ? (
              <div className="rounded-md bg-[hsl(var(--brand-6)/0.1)] p-3 text-xs text-[hsl(var(--brand-6))]">
                Pedido mínimo: {formatUsd(pricingCfg.minOrderUsd)}. Te faltan {formatUsd(pricingCfg.minOrderUsd - totalFinal)} para completar.
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                El precio ya incluye compra en EE.UU., consolidación en Miami y envío a Venezuela. Entrega con paqueterías nacionales.
              </div>
            )}
            <Button asChild size="lg" disabled={belowMin}>
              <Link href={belowMin ? '/search' : '/checkout'}>
                {belowMin ? 'Seguir comprando' : 'Ir al checkout'}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
