'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface CartLine {
  product_id: string;
  product_source: 'amazon';
  title: string;
  image_url: string;
  price_usd: number;
  quantity: number;
  weight_g?: number | null;
}

export async function addToCart(line: CartLine) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, needsAuth: true as const };
  const { data: existing } = await supabase
    .from('cart_items')
    .select('id,quantity')
    .eq('user_id', user.id)
    .eq('product_id', line.product_id)
    .maybeSingle();
  if (existing) {
    await supabase.from('cart_items').update({ quantity: existing.quantity + line.quantity }).eq('id', existing.id);
  } else {
    await supabase.from('cart_items').insert({ user_id: user.id, ...line });
  }
  revalidatePath('/cart');
  return { ok: true as const };
}

export async function updateCartQty(id: string, quantity: number) {
  const supabase = await createClient();
  if (quantity <= 0) await supabase.from('cart_items').delete().eq('id', id);
  else await supabase.from('cart_items').update({ quantity }).eq('id', id);
  revalidatePath('/cart');
}

export async function removeFromCart(id: string) {
  const supabase = await createClient();
  await supabase.from('cart_items').delete().eq('id', id);
  revalidatePath('/cart');
}

export async function mergeLocalCart(lines: CartLine[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  for (const l of lines) await addToCart(l);
}
