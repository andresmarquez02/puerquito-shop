import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { CouponAdminForm } from '@/components/admin/coupon-form';

export default async function AdminCoupons() {
  const supabase = await createClient();
  const { data: coupons } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">Cupones</h1>
      <Card><CardContent className="p-6"><CouponAdminForm /></CardContent></Card>
      <Card><CardContent className="p-0"><Table>
        <THead><TR><TH>Código</TH><TH>Tipo</TH><TH>Valor</TH><TH>Usos</TH><TH>Expira</TH><TH>Activo</TH></TR></THead>
        <TBody>
          {(coupons ?? []).map((c: any) => (
            <TR key={c.id}>
              <TD className="font-mono">{c.code}</TD>
              <TD>{c.discount_type}</TD>
              <TD>{c.discount_type === 'percent' ? `${c.discount_value}%` : `$${c.discount_value}`}</TD>
              <TD>{c.times_used}/{c.max_uses ?? '∞'}</TD>
              <TD>{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : '—'}</TD>
              <TD>{c.active ? '✓' : '✗'}</TD>
            </TR>
          ))}
        </TBody>
      </Table></CardContent></Card>
    </div>
  );
}
