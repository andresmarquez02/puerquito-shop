// Minimal DB-level types used across the app. Generate full types with
// `npx supabase gen types typescript --project-id <id> > types/db-generated.ts`.

export type OrderStatus =
  | 'pendiente_verificacion'
  | 'en_proceso'
  | 'en_camino'
  | 'entregado'
  | 'cancelada';

export type PaymentMethod = 'pago_movil' | 'transferencia' | 'stripe';
export type PaymentStatus = 'pendiente_verificacion' | 'pagado' | 'rechazado' | 'reembolsado';
export type ProductSource = 'amazon';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  role: 'customer' | 'admin';
  created_at: string;
}

export interface NormalizedProduct {
  id: string;
  source: ProductSource;
  title: string;
  price_usd: number;
  images: string[];
  url: string;
  weight_g?: number | null;
  description?: string | null;
  rating?: number | null;
  raw?: unknown;
}
