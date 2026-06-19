import { SiteHeader } from '@/components/site-header';
import { AdminShell } from '@/components/admin/admin-shell';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?redirect_to=/admin');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') redirect('/dashboard');

  const photoUrl = (user.user_metadata?.avatar_url as string | undefined)
    || (user.user_metadata?.picture as string | undefined)
    || '';

  return (
    <>
      <SiteHeader />
      <AdminShell userName={profile?.full_name ?? ''} userEmail={user.email ?? ''} photoUrl={photoUrl}>
        {children}
      </AdminShell>
    </>
  );
}
