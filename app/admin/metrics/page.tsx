import { createAdminClient } from '@/lib/supabase/admin';
import { Card, CardContent } from '@/components/ui/card';
import { formatUsd } from '@/lib/utils/format';
import { MetricsChart } from '@/components/admin/metrics-chart';

export default async function AdminMetrics() {
  const admin = createAdminClient();

  const [{ data: kpis }, { data: daily }, { data: topProducts }, { data: byMethod }, { data: newUsers }] =
    await Promise.all([
      admin.rpc('get_kpis'),
      admin.from('metrics_daily_sales').select('*').order('day', { ascending: false }).limit(30),
      admin.from('metrics_top_products').select('*').limit(10),
      admin.from('metrics_by_payment_method').select('*'),
      admin.from('metrics_new_users').select('*').order('day', { ascending: false }).limit(30),
    ]);

  const k: any = kpis ?? { today: {}, week: {}, month: {}, pending_verification: 0 };
  const newUsersMonth = (newUsers ?? []).reduce((sum: number, r: any) => sum + Number(r.new_users ?? 0), 0);

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">Métricas</h1>
      <div className="grid gap-3 md:grid-cols-4">
        <Stat label="Ventas hoy" value={formatUsd(Number(k.today?.revenue_usd ?? 0))} />
        <Stat label="Ventas semana" value={formatUsd(Number(k.week?.revenue_usd ?? 0))} />
        <Stat label="Ventas mes" value={formatUsd(Number(k.month?.revenue_usd ?? 0))} />
        <Stat label="Pend. verificación" value={String(k.pending_verification ?? 0)} />
      </div>

      <Card><CardContent className="p-6">
        <h2 className="mb-3 font-semibold">Ventas últimos 30 días</h2>
        <MetricsChart data={(daily ?? []).slice().reverse().map((r: any) => ({
          day: new Date(r.day).toLocaleDateString('es-VE', { month: 'short', day: 'numeric' }),
          total_usd: Number(r.revenue_usd ?? 0),
        }))} />
      </CardContent></Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardContent className="p-6">
          <h2 className="mb-3 font-semibold">Ventas por método de pago</h2>
          <ul className="grid gap-1 text-sm">
            {(byMethod ?? []).map((r: any) => (
              <li key={r.payment_method} className="flex justify-between">
                <span>{r.payment_method}</span>
                <span>{r.total_orders} · {formatUsd(Number(r.revenue_usd ?? 0))}</span>
              </li>
            ))}
          </ul>
        </CardContent></Card>

        <Card><CardContent className="p-6">
          <h2 className="mb-3 font-semibold">Productos más vendidos</h2>
          <ul className="grid gap-1 text-sm">
            {(topProducts ?? []).map((p: any) => (
              <li key={`${p.product_source}-${p.product_id}`} className="flex justify-between gap-2">
                <span className="line-clamp-1">{p.title}</span>
                <span className="shrink-0 font-medium">{p.total_units_sold}</span>
              </li>
            ))}
          </ul>
        </CardContent></Card>
      </div>

      <Card><CardContent className="p-6">
        <p className="text-xs text-muted-foreground">Nuevos usuarios (últimos 30 días)</p>
        <p className="mt-1 text-2xl font-bold">{newUsersMonth}</p>
      </CardContent></Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <Card><CardContent className="p-6"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></CardContent></Card>;
}
