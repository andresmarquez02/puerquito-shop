import { createClient } from '@/lib/supabase/server';
import { MobileBottomNavClient } from './mobile-bottom-nav-client';

export async function MobileBottomNav() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let cartCount = 0;
  let wishlistCount = 0;
  if (user) {
    const [cart, wish] = await Promise.all([
      supabase.from('cart_items').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('wishlist_items').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ]);
    cartCount = cart.count ?? 0;
    wishlistCount = wish.count ?? 0;
  }
  return <MobileBottomNavClient isAuthed={!!user} cartCount={cartCount} wishlistCount={wishlistCount} />;
}
