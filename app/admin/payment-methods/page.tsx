import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { PaymentMethodsAdmin } from '@/components/admin/payment-methods-admin';

export default async function AdminPaymentMethods() {
  const supabase = await createClient();
  const { data } = await supabase.from('payment_methods').select('*').order('created_at', { ascending: false });
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">Métodos de pago</h1>
      <PaymentMethodsAdmin methods={data ?? []} />
    </div>
  );
}
