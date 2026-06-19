import { createAdminClient } from '@/lib/supabase/admin';

export interface ShippingRule {
  id: string;
  min_weight_g: number;
  max_weight_g: number | null;
  price_usd: number;
  per_kg_extra_usd: number | null;
  notes: string | null;
}

export async function getShippingRules(): Promise<ShippingRule[]> {
  const admin = createAdminClient();
  const { data } = await admin.from('shipping_rules').select('*').order('min_weight_g');
  return (data ?? []) as ShippingRule[];
}

export async function calculateShippingUsd(weightG: number | null): Promise<{ cost: number; rule: ShippingRule | null; unknown: boolean }> {
  if (weightG == null || weightG <= 0) return { cost: 0, rule: null, unknown: true };
  const rules = await getShippingRules();
  const match = rules.find((r) => weightG >= r.min_weight_g && (r.max_weight_g == null || weightG <= r.max_weight_g));
  if (!match) return { cost: 0, rule: null, unknown: true };
  let cost = Number(match.price_usd);
  if (match.per_kg_extra_usd && match.max_weight_g != null && weightG > match.max_weight_g) {
    const extraKg = Math.ceil((weightG - match.max_weight_g) / 1000);
    cost += extraKg * Number(match.per_kg_extra_usd);
  }
  return { cost, rule: match, unknown: false };
}
