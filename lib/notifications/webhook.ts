import { getSetting } from '@/lib/supabase/settings';

export interface N8nPayload {
  event:
    | 'order_created'
    | 'order_status_changed'
    | 'shipping_quote_sent'
    | 'order_paid'
    | 'payment_verified'
    | 'received_by_customer';
  order_id: string;
  user_name: string;
  user_phone: string;
  user_email?: string;
  status: string;
  total_usd: number;
  total_bs: number;
  products: string[];
  message: string;
  shipping_usd?: number;
  subtotal_usd?: number;
  pay_url?: string;
  payment_method?: string;
  amount_paid_usd?: number;
  amount_paid_bs?: number;
  payment_sequence?: 1 | 2;
}

export async function sendN8nWebhook(payload: N8nPayload) {
  const url = await getSetting('webhook_n8n_url');
  if (!url) return; // silently ignore when not configured
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    console.error('n8n webhook failed (ignored):', e);
  }
}
