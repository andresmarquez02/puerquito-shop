import { createClient } from '@/lib/supabase/server';
import { ProfileForm } from '@/components/profile-form';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user!.id).single();
  const hasPassword = (user!.identities ?? []).some((i) => i.provider === 'email');
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Mi perfil</h1>
      <ProfileForm profile={profile} email={user!.email!} hasPassword={hasPassword} />
    </div>
  );
}
