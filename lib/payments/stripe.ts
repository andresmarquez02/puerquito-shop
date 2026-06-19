import Stripe from 'stripe';
import { getSettings } from '@/lib/supabase/settings';

export async function getStripe(): Promise<Stripe | null> {
  const { stripe_secret_key } = await getSettings(['stripe_secret_key']);
  const key = stripe_secret_key || process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export async function createStripePaymentIntent(amountUsd: number, metadata: Record<string, string>) {
  const stripe = await getStripe();
  if (!stripe) throw new Error('Stripe no está configurado');
  return stripe.paymentIntents.create({
    amount: Math.round(amountUsd * 100),
    currency: 'usd',
    automatic_payment_methods: { enabled: true },
    metadata,
  });
}
