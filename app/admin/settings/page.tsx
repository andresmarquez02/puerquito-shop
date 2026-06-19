import { getSettings } from '@/lib/supabase/settings';
import { SettingsForm } from '@/components/admin/settings-form';

export default async function AdminSettings() {
  const s = await getSettings([
    'business_name', 'business_logo_url', 'shipping_notice',
    'stripe_publishable_key', 'stripe_secret_key',
    'exchange_rate_api_url', 'exchange_rate_api_backup_url', 'exchange_rate_manual_override',
    'conversion_surcharge_percent',
    'webhook_n8n_url',
    'resend_api_key', 'notification_email_from',
    'pricing_handling_fee_percent', 'pricing_profit_margin_percent',
    'pricing_gateway_fee_percent', 'pricing_default_item_weight_g',
    'pricing_min_order_usd',
    'payment_split_enabled', 'payment_split_min_order_usd',
  ]);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Configuración</h1>
      <SettingsForm initial={s} />
    </div>
  );
}
