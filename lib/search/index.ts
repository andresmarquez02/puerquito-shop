import { scrapeAmazonProduct, searchAmazonProducts } from '@/lib/amazon/scraper';
import { detectInputType } from './url-parser';
import type { NormalizedProduct } from '@/types/db';
import { createAdminClient } from '@/lib/supabase/admin';
import { isBlockedQuery, isBlockedText, BLOCKED_MESSAGE } from './content-filter';

const CACHE_HOURS = 6;

async function getCached(id: string): Promise<NormalizedProduct | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from('products_cache')
    .select('raw_data, expires_at')
    .eq('id', id)
    .maybeSingle();
  if (!data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) return null;
  return data.raw_data as NormalizedProduct;
}

async function setCached(product: NormalizedProduct) {
  const admin = createAdminClient();
  const expires_at = new Date(Date.now() + CACHE_HOURS * 3600 * 1000).toISOString();
  await admin.from('products_cache').upsert(
    {
      id: product.id,
      source: product.source,
      title: product.title,
      price_usd: product.price_usd,
      images: (product as any).images ?? [],
      url: (product as any).url ?? null,
      weight_g: (product as any).weight_g ?? null,
      raw_data: product,
      expires_at,
    },
    { onConflict: 'id' },
  );
}

export interface SearchOptions {
  limit?: number;
  offset?: number;
}

export async function unifiedSearch(input: string, opts: SearchOptions = {}) {
  if (isBlockedQuery(input)) {
    return { items: [], total: 0, errors: [{ source: 'filter', message: BLOCKED_MESSAGE }], blocked: true as const };
  }

  const parsed = detectInputType(input);
  const errors: { source: string; message: string }[] = [];

  if (parsed.type === 'amazon_foreign_url') {
    return {
      items: [],
      total: 0,
      errors: [{ source: 'amazon', message: 'Sólo aceptamos enlaces de amazon.com (EE.UU.). Los productos de otras tiendas Amazon no están disponibles para envío.' }],
    };
  }

  if (parsed.type === 'amazon_url') {
    const cached = await getCached(`amazon_${parsed.value}`);
    if (cached) return { items: [cached], total: 1, errors };
    try {
      const product = await scrapeAmazonProduct(parsed.value);
      await setCached(product).catch(() => {});
      return { items: [product], total: 1, errors };
    } catch (e: any) {
      return { items: [], total: 0, errors: [{ source: 'amazon', message: e.message }] };
    }
  }

  const rawResults = await searchAmazonProducts(parsed.value, Math.floor((opts.offset ?? 0) / 16) + 1)
    .catch((e) => { errors.push({ source: 'amazon', message: e.message }); return [] as NormalizedProduct[]; });
  const results = rawResults.filter((p) => !isBlockedText(p.title) && !isBlockedText((p as any).description ?? ''));
  return { items: results, total: results.length, errors };
}

export async function getProductById(id: string): Promise<NormalizedProduct | null> {
  let product: NormalizedProduct | null = null;
  const cached = await getCached(id);
  if (cached) product = cached;
  else if (id.startsWith('amazon_')) {
    product = await scrapeAmazonProduct(id.replace(/^amazon_/, ''));
    await setCached(product).catch(() => {});
  }
  if (product && (isBlockedText(product.title) || isBlockedText((product as any).description ?? ''))) {
    return null;
  }
  return product;
}
