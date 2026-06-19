import { createAdminClient } from './admin';

export type SettingKey =
  | 'stripe_publishable_key' | 'stripe_secret_key'
  | 'exchange_rate_api_url' | 'exchange_rate_api_backup_url' | 'exchange_rate_manual_override'
  | 'conversion_surcharge_percent'
  | 'webhook_n8n_url'
  | 'resend_api_key' | 'notification_email_from'
  | 'business_name' | 'business_logo_url' | 'shipping_notice'
  | 'payment_methods_enabled'
  | 'pricing_handling_fee_percent'
  | 'pricing_profit_margin_percent'
  | 'pricing_gateway_fee_percent'
  | 'pricing_default_item_weight_g'
  | 'pricing_min_order_usd'
  | 'payment_split_enabled'
  | 'payment_split_min_order_usd';

let cache = new Map<string, { value: string | null; at: number }>();
const TTL = 60_000;

export async function getSetting(key: SettingKey): Promise<string | null> {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < TTL) return cached.value;
  const admin = createAdminClient();
  const { data } = await admin.from('app_settings').select('value').eq('key', key).maybeSingle();
  const value = (data?.value as string | null) ?? null;
  cache.set(key, { value, at: Date.now() });
  return value;
}

export async function getSettings(keys: SettingKey[]): Promise<Record<string, string | null>> {
  const admin = createAdminClient();
  const { data } = await admin.from('app_settings').select('key,value').in('key', keys);
  const result: Record<string, string | null> = {};
  for (const k of keys) result[k] = null;
  for (const row of data ?? []) result[row.key] = row.value as string | null;
  return result;
}

export async function setSetting(key: SettingKey, value: string | null) {
  const admin = createAdminClient();
  await admin.from('app_settings').upsert({ key, value }, { onConflict: 'key' });
  cache.delete(key);
}

export function clearSettingsCache() { cache.clear(); }
