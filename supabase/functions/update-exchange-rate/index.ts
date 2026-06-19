// Supabase Edge Function — ejecutada por pg_cron cada 30 min.
// Despliegue: npx supabase functions deploy update-exchange-rate
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const DEFAULT_PRIMARY = 'https://ve.dolarapi.com/v1/dolares/paralelo';

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  async function getSetting(key: string): Promise<string | null> {
    const { data } = await supabase.from('app_settings').select('value').eq('key', key).maybeSingle();
    return (data?.value as string | null) ?? null;
  }

  const manual = await getSetting('exchange_rate_manual_override');
  if (manual && parseFloat(manual) > 0) return Response.json({ skipped: true, reason: 'manual override' });

  const primary = (await getSetting('exchange_rate_api_url')) || DEFAULT_PRIMARY;
  const backup = await getSetting('exchange_rate_api_backup_url');

  async function fetchFrom(url: string) {
    const res = await fetch(url);
    const data = await res.json();
    const rate = data.promedio ?? (data.compra && data.venta ? (data.compra + data.venta) / 2 : data.venta);
    if (rate && rate > 0) {
      await supabase.from('exchange_rate_log').insert({ rate_bs_per_usd: rate, source: url, raw_response: data });
      return rate;
    }
    return null;
  }

  try {
    const r = await fetchFrom(primary);
    if (r) return Response.json({ ok: true, rate: r, source: primary });
  } catch (e) { console.error(e); }

  if (backup) {
    try {
      const r = await fetchFrom(backup);
      if (r) return Response.json({ ok: true, rate: r, source: backup });
    } catch (e) { console.error(e); }
  }

  return Response.json({ ok: false, error: 'no rate fetched' }, { status: 500 });
});
