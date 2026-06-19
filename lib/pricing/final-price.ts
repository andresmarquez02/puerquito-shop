import 'server-only';
import { getSettings } from '@/lib/supabase/settings';
import { calculateShippingUsd } from '@/lib/shipping';

export type PriceBreakdown = {
  source_price: number;
  handling_fee: number;
  shipping: number;
  gateway_fee: number;
  margin: number;
  final_usd: number;
  weight_g_used: number;
  weight_is_estimate: boolean;
  shipping_is_unknown: boolean;
};

export type PricingConfig = {
  handlingFeePercent: number;
  profitMarginPercent: number;
  gatewayFeePercent: number;
  defaultItemWeightG: number;
  minOrderUsd: number;
  splitEnabled: boolean;
  splitMinOrderUsd: number;
};

const DEFAULTS: PricingConfig = {
  handlingFeePercent: 12,
  profitMarginPercent: 20,
  gatewayFeePercent: 4,
  defaultItemWeightG: 500,
  minOrderUsd: 25,
  splitEnabled: false,
  splitMinOrderUsd: 40,
};

let cache: { cfg: PricingConfig; at: number } | null = null;
const TTL = 60_000;

export async function getPricingConfig(): Promise<PricingConfig> {
  if (cache && Date.now() - cache.at < TTL) return cache.cfg;
  const s = await getSettings([
    'pricing_handling_fee_percent',
    'pricing_profit_margin_percent',
    'pricing_gateway_fee_percent',
    'pricing_default_item_weight_g',
    'pricing_min_order_usd',
    'payment_split_enabled',
    'payment_split_min_order_usd',
  ]);
  const cfg: PricingConfig = {
    handlingFeePercent: parseNumber(s.pricing_handling_fee_percent, DEFAULTS.handlingFeePercent),
    profitMarginPercent: parseNumber(s.pricing_profit_margin_percent, DEFAULTS.profitMarginPercent),
    gatewayFeePercent: parseNumber(s.pricing_gateway_fee_percent, DEFAULTS.gatewayFeePercent),
    defaultItemWeightG: parseNumber(s.pricing_default_item_weight_g, DEFAULTS.defaultItemWeightG),
    minOrderUsd: parseNumber(s.pricing_min_order_usd, DEFAULTS.minOrderUsd),
    splitEnabled: String(s.payment_split_enabled ?? '').toLowerCase() === 'true',
    splitMinOrderUsd: parseNumber(s.payment_split_min_order_usd, DEFAULTS.splitMinOrderUsd),
  };
  cache = { cfg, at: Date.now() };
  return cfg;
}

function parseNumber(v: string | null, fallback: number): number {
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function invalidatePricingCache() { cache = null; }

export async function calculateFinalPrice(
  sourcePriceUsd: number,
  weightG: number | null,
  cfg?: PricingConfig,
): Promise<PriceBreakdown> {
  const c = cfg ?? (await getPricingConfig());
  const weightIsEstimate = weightG == null || weightG <= 0;
  const weightUsed = weightIsEstimate ? c.defaultItemWeightG : Math.max(weightG!, 250);

  const ship = await calculateShippingUsd(weightUsed);
  const shippingCost = ship.cost;

  const handling = round2(sourcePriceUsd * (c.handlingFeePercent / 100));
  const preFees = sourcePriceUsd + handling + shippingCost;

  const gateway = round2(preFees * (c.gatewayFeePercent / 100));
  const margin = round2(preFees * (c.profitMarginPercent / 100));

  const final = round2(preFees + gateway + margin);

  return {
    source_price: round2(sourcePriceUsd),
    handling_fee: handling,
    shipping: round2(shippingCost),
    gateway_fee: gateway,
    margin,
    final_usd: final,
    weight_g_used: weightUsed,
    weight_is_estimate: weightIsEstimate,
    shipping_is_unknown: ship.unknown,
  };
}

export async function calculateFinalPrices(
  items: { priceUsd: number; weightG: number | null }[],
): Promise<PriceBreakdown[]> {
  const cfg = await getPricingConfig();
  return Promise.all(items.map((i) => calculateFinalPrice(i.priceUsd, i.weightG, cfg)));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
