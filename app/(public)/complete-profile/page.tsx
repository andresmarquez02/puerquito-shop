import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CompleteProfileForm } from '@/components/auth/complete-profile-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default async function CompleteProfilePage({
  searchParams,
}: {
  searchParams: { redirect_to?: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone, address, city, state, auth_provider')
    .eq('id', user.id)
    .single();

  if (profile?.phone && profile.phone.trim() !== '') {
    redirect(searchParams.redirect_to || '/');
  }

  return (
    <div className="mx-auto max-w-lg py-12">
      <Card>
        <CardHeader><CardTitle>Completa tu perfil</CardTitle></CardHeader>
        <CardContent>
          <Alert variant="info" className="mb-4">
            <AlertDescription className="text-xs">
              Necesitamos tu teléfono para coordinar la entrega y notificarte por WhatsApp el estado del pedido.
            </AlertDescription>
          </Alert>
          <CompleteProfileForm
            initial={{
              full_name: profile?.full_name ?? '',
              phone: profile?.phone ?? '',
              address: profile?.address ?? '',
              city: profile?.city ?? '',
              state: profile?.state ?? '',
            }}
            redirectTo={searchParams.redirect_to || '/'}
          />
        </CardContent>
      </Card>
    </div>
  );
}
