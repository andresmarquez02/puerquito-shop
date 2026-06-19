'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface WishlistItem {
  product_id: string;
  product_source: 'amazon';
  title: string;
  image_url: string;
  price_usd: number;
}

export async function getWishlistIds(): Promise<string[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('wishlist_items').select('product_id').eq('user_id', user.id);
  return (data ?? []).map((r) => r.product_id);
}

export async function toggleWishlist(item: WishlistItem): Promise<{ ok: boolean; active: boolean; needsAuth?: true }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, active: false, needsAuth: true };

  const { data: existing } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('user_id', user.id)
    .eq('product_id', item.product_id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from('wishlist_items').delete().eq('id', existing.id);
    if (error) { console.error('[wishlist delete]', error); return { ok: false, active: true }; }
    revalidatePath('/dashboard/wishlist');
    return { ok: true, active: false };
  }

  const { error } = await supabase.from('wishlist_items').insert({ user_id: user.id, ...item });
  if (error) { console.error('[wishlist insert]', error); return { ok: false, active: false }; }
  revalidatePath('/dashboard/wishlist');
  return { ok: true, active: true };
}

export async function removeWishlist(productId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('wishlist_items').delete().eq('user_id', user.id).eq('product_id', productId);
  revalidatePath('/dashboard/wishlist');
}

export async function mergeLocalWishlist(items: WishlistItem[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || items.length === 0) return;
  const rows = items.map((i) => ({ user_id: user.id, ...i }));
  await supabase.from('wishlist_items').upsert(rows, { onConflict: 'user_id,product_id', ignoreDuplicates: true });
  revalidatePath('/dashboard/wishlist');
}
