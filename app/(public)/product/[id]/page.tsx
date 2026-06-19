import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getProductById } from '@/lib/search';
import { getEffectiveRate } from '@/lib/exchange-rate';
import { calculateFinalPrice } from '@/lib/pricing/final-price';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PriceDisplay } from '@/components/price-display';
import { AddToCartButton } from '@/components/product/add-to-cart-button';
import type { NormalizedProduct } from '@/types/db';
import { AlertCircle, ArrowLeft, ExternalLink } from 'lucide-react';

type FetchResult =
  | { kind: 'ok'; product: NormalizedProduct }
  | { kind: 'unsupported' }
  | { kind: 'error'; message: string; id: string };

async function fetchProduct(rawId: string): Promise<FetchResult> {
  let decoded = rawId;
  try { decoded = decodeURIComponent(rawId); } catch { /* leave as-is */ }

  if (!decoded.startsWith('amazon_')) {
    return { kind: 'unsupported' };
  }
  try {
    const product = await getProductById(decoded);
    if (!product) return { kind: 'error', message: 'Producto no encontrado.', id: decoded };
    return { kind: 'ok', product };
  } catch (e: any) {
    console.error(`[product ${decoded}]`, e);
    return { kind: 'error', message: e?.message ?? 'Error desconocido', id: decoded };
  }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await fetchProduct(id);

  if (result.kind === 'unsupported') notFound();

  if (result.kind === 'error') {
    const externalUrl = `https://www.amazon.com/dp/${result.id.replace(/^amazon_/, '')}`;
    const isCaptcha = /captcha|robot|block/i.test(result.message);
    return (
      <div className="mx-auto max-w-2xl py-10">
        <Link href="/search" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Volver a la búsqueda
        </Link>
        <Alert variant="warning">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No pudimos cargar este producto</AlertTitle>
          <AlertDescription className="mt-2 flex flex-col gap-3">
            <p>
              {isCaptcha
                ? 'Amazon bloqueó temporalmente la consulta automática. Intenta de nuevo en unos minutos o ábrelo directamente.'
                : result.message}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <a href={externalUrl} target="_blank" rel="noopener noreferrer">
                  Ver en Amazon <ExternalLink className="ml-1 h-3.5 w-3.5" />
                </a>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <Link href="/search">Seguir buscando</Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">ID: {result.id}</p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const product = result.product;
  const [rate, breakdown] = await Promise.all([
    getEffectiveRate().catch(() => ({ effective: 0, base: 0, surcharge_percent: 0, source: '', stale: true })),
    calculateFinalPrice(product.price_usd, product.weight_g ?? null),
  ]);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_400px]">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
          {product.images[0] && (
            <Image src={product.images[0]} alt={product.title} fill unoptimized className="object-contain p-4" />
          )}
          <Badge variant={product.source} className="absolute left-3 top-3 uppercase">{product.source}</Badge>
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {product.images.slice(0, 6).map((img, i) => (
              <div key={i} className="relative h-20 w-20 shrink-0 rounded border bg-muted">
                <Image src={img} alt="" fill unoptimized className="object-contain p-1" />
              </div>
            ))}
          </div>
        )}
      </div>

      <aside className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">{product.title}</h1>
        <div>
          <PriceDisplay priceUsd={breakdown.final_usd} effectiveRate={rate.effective} size="lg" />
          <p className="mt-1 text-xs text-muted-foreground">
            Precio final entregado en Venezuela {breakdown.weight_is_estimate && '(estimado — peso real por confirmar)'}
          </p>
        </div>

        {rate.surcharge_percent > 0 && (
          <div className="rounded-md bg-muted/50 p-3 text-[11px] text-muted-foreground">
            Tipo de cambio: Bs. {rate.base.toFixed(2)} + {rate.surcharge_percent}% = Bs. {rate.effective.toFixed(2)}/USD
          </div>
        )}

        <AddToCartButton
          product={{
            product_id: product.id,
            product_source: product.source,
            title: product.title,
            image_url: product.images[0] ?? '',
            price_usd: product.price_usd,
            weight_g: product.weight_g ?? null,
          }}
        />

        <Alert variant="info">
          <AlertDescription className="text-xs">
            El precio ya incluye compra en EE.UU., consolidación en Miami y envío a Venezuela.
          </AlertDescription>
        </Alert>

        {product.description && (
          <div className="mt-4">
            <h2 className="mb-2 font-medium">Descripción</h2>
            <div className="max-h-60 overflow-y-auto whitespace-pre-line text-sm text-muted-foreground">
              {product.description}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
