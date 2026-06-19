import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatUsd, formatDate, orderStatusLabel, paymentStatusLabel, paymentMethodLabel } from '@/lib/utils/format';
import { AdminOrderRealtime } from '@/components/admin/order-realtime';

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  let q = supabase.from('orders').select('*, profiles(full_name, email, phone)').order('created_at', { ascending: false });
  if (sp.status) q = q.eq('status', sp.status);
  const { data: orders } = await q;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Órdenes</h1>
        <form><select name="status" defaultValue={sp.status ?? ''} className="h-10 rounded-md border px-3 text-sm">
          <option value="">Todos los estados</option>
          <option value="pendiente_pago">Pendiente de pago</option>
          <option value="pendiente_verificacion">Verificando pago</option>
          <option value="en_proceso">Comprando producto</option>
          <option value="en_casillero_miami">En casillero Miami</option>
          <option value="en_transito_ve">En tránsito a VE</option>
          <option value="en_venezuela">Llegó a Venezuela</option>
          <option value="pendiente_pago_final">Pago final pendiente</option>
          <option value="pendiente_verificacion_final">Verificando pago final</option>
          <option value="entrega_nacional">Entrega nacional</option>
          <option value="entregado">Entregado</option>
          <option value="cancelada">Cancelada</option>
        </select></form>
      </div>
      <AdminOrderRealtime />
      <Card><CardContent className="p-0">
        <Table>
          <THead><TR><TH>#</TH><TH>Cliente</TH><TH>Fecha</TH><TH>Estado</TH><TH>Pago</TH><TH>Total</TH><TH></TH></TR></THead>
          <TBody>
            {(orders ?? []).map((o: any) => (
              <TR key={o.id}>
                <TD className="font-mono text-xs">#{o.id.slice(0, 8)}</TD>
                <TD>{o.profiles?.full_name ?? o.profiles?.email}</TD>
                <TD>{formatDate(o.created_at)}</TD>
                <TD><Badge variant="secondary">{orderStatusLabel(o.status)}</Badge></TD>
                <TD>{paymentMethodLabel(o.payment_method)} — <span className="text-xs">{paymentStatusLabel(o.payment_status)}</span></TD>
                <TD>{formatUsd(Number(o.total_usd))}</TD>
                <TD><Link href={`/admin/orders/${o.id}`} className="text-primary underline">Ver</Link></TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
