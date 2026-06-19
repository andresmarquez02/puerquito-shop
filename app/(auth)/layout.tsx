import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { WishlistSync } from '@/components/auth/wishlist-sync';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { createClient } from '@/lib/supabase/server';

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let name = '';
  let isAdmin = false;
  let photoUrl = '';
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', user.id)
      .maybeSingle();
    name = profile?.full_name ?? '';
    isAdmin = profile?.role === 'admin';
    photoUrl = (user.user_metadata?.avatar_url as string | undefined)
      || (user.user_metadata?.picture as string | undefined)
      || '';
  }

  return (
    <>
      <SiteHeader />
      <WishlistSync />
      <DashboardShell userName={name} userEmail={user?.email ?? ''} isAdmin={isAdmin} photoUrl={photoUrl}>
        {children}
      </DashboardShell>
      <SiteFooter />
    </>
  );
}
