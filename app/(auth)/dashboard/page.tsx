import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { formatUsd, formatBsd, formatDate } from '@/lib/utils/format';

const STATUS_LABEL: Record<string, string> = {
  pendiente_verificacion: 'Pendiente verificación',
  en_proceso: 'En proceso',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelada: 'Cancelada',
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: orders } = await supabase
    .from('orders').select('*').eq('user_id', user!.id).order('created_at', { ascending: false });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Mis órdenes</h1>
      <Card>
        <CardContent className="p-0">
          <Table>
            <THead><TR><TH>Orden</TH><TH>Fecha</TH><TH>Estado</TH><TH>Total</TH><TH></TH></TR></THead>
            <TBody>
              {(orders ?? []).map((o) => (
                <TR key={o.id}>
                  <TD className="font-mono text-xs">#{o.id.slice(0, 8)}</TD>
                  <TD>{formatDate(o.created_at)}</TD>
                  <TD><Badge variant="secondary">{STATUS_LABEL[o.status] ?? o.status}</Badge></TD>
                  <TD>{formatUsd(Number(o.total_usd))} <span className="text-xs text-muted-foreground">/ {formatBsd(Number(o.total_bs))}</span></TD>
                  <TD><Link className="text-primary underline" href={`/dashboard/orders/${o.id}`}>Ver</Link></TD>
                </TR>
              ))}
              {(!orders || orders.length === 0) && <TR><TD colSpan={5} className="py-8 text-center text-muted-foreground">Aún no tienes órdenes</TD></TR>}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
