import { createAdminClient } from '@/lib/supabase/admin';
import { getSettings } from '@/lib/supabase/settings';

const DEFAULT_PRIMARY = 'https://ve.dolarapi.com/v1/dolares/paralelo';

async function saveRate(rate: number, source: string, raw: unknown, isManual = false) {
  const admin = createAdminClient();
  await admin.from('exchange_rate_log').insert({
    rate,
    source,
    raw_response: raw as any,
    is_manual: isManual,
  });
}

async function getLastSavedRate(): Promise<number | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from('exchange_rate_log')
    .select('rate')
    .order('fetched_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.rate ?? null;
}

export async function fetchExchangeRate(): Promise<{ rate: number; source: string; stale: boolean }> {
  const s = await getSettings([
    'exchange_rate_api_url',
    'exchange_rate_api_backup_url',
    'exchange_rate_manual_override',
  ]);
  const manual = s.exchange_rate_manual_override ? parseFloat(s.exchange_rate_manual_override) : NaN;
  if (!isNaN(manual) && manual > 0) return { rate: manual, source: 'manual', stale: false };

  const primary = s.exchange_rate_api_url || DEFAULT_PRIMARY;
  try {
    const res = await fetch(primary, { cache: 'no-store' });
    const data = await res.json();
    const rate =
      data.promedio ??
      (data.compra && data.venta ? (data.compra + data.venta) / 2 : undefined) ??
      data.venta;
    if (rate && rate > 0) {
      await saveRate(rate, primary, data).catch(() => {});
      return { rate, source: primary, stale: false };
    }
  } catch (e) {
    console.error('primary fx api failed', e);
  }

  if (s.exchange_rate_api_backup_url) {
    try {
      const res = await fetch(s.exchange_rate_api_backup_url, { cache: 'no-store' });
      const data = await res.json();
      const rate = data.promedio ?? data.venta ?? data?.USD?.rate;
      if (rate && rate > 0) {
        await saveRate(rate, s.exchange_rate_api_backup_url, data).catch(() => {});
        return { rate, source: s.exchange_rate_api_backup_url, stale: false };
      }
    } catch (e) {
      console.error('backup fx api failed', e);
    }
  }

  const last = await getLastSavedRate();
  if (last) return { rate: last, source: 'cache', stale: true };
  throw new Error('No se pudo obtener el tipo de cambio. Configura un valor manual en /admin/settings.');
}

export async function getEffectiveRate(): Promise<{
  base: number; surcharge_percent: number; effective: number; source: string; stale: boolean;
}> {
  const { rate, source, stale } = await fetchExchangeRate();
  const s = await getSettings(['conversion_surcharge_percent']);
  const surcharge = parseFloat(s.conversion_surcharge_percent ?? '5') || 0;
  return { base: rate, surcharge_percent: surcharge, effective: rate * (1 + surcharge / 100), source, stale };
}

export function calculatePriceBsd(priceUsd: number, effectiveRate: number) {
  return priceUsd * effectiveRate;
}
