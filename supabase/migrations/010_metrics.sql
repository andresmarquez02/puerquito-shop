-- ============================================================
-- 010_metrics.sql
-- Vistas y funciones para métricas del dashboard admin
-- ============================================================

-- Vista: resumen de ventas diarias
create or replace view public.metrics_daily_sales as
select
  date_trunc('day', created_at) as day,
  count(*)                       as total_orders,
  count(*) filter (where status = 'entregado')   as delivered,
  count(*) filter (where status = 'en_camino')   as in_transit,
  count(*) filter (where status = 'en_proceso')  as processing,
  count(*) filter (where status = 'cancelada')   as cancelled,
  sum(total_usd) filter (where status != 'cancelada') as revenue_usd,
  sum(total_bs)  filter (where status != 'cancelada') as revenue_bs
from public.orders
group by date_trunc('day', created_at)
order by day desc;

-- Vista: productos más vendidos
create or replace view public.metrics_top_products as
select
  oi.product_id,
  oi.product_source,
  oi.title,
  oi.image_url,
  sum(oi.quantity)          as total_units_sold,
  sum(oi.subtotal_usd)      as total_revenue_usd,
  count(distinct oi.order_id) as total_orders
from public.order_items oi
join public.orders o on o.id = oi.order_id
where o.status != 'cancelada'
group by oi.product_id, oi.product_source, oi.title, oi.image_url
order by total_units_sold desc;

-- Vista: resumen por método de pago
create or replace view public.metrics_by_payment_method as
select
  payment_method,
  count(*)                                         as total_orders,
  sum(total_usd) filter (where status != 'cancelada') as revenue_usd,
  count(*) filter (where payment_status = 'pendiente') as pending_verification
from public.orders
group by payment_method;

-- Vista: nuevos usuarios por día
create or replace view public.metrics_new_users as
select
  date_trunc('day', created_at) as day,
  count(*)                       as new_users
from public.profiles
where role = 'customer'
group by date_trunc('day', created_at)
order by day desc;

-- Función: KPIs del período actual (hoy, semana, mes)
create or replace function public.get_kpis()
returns jsonb language plpgsql stable security definer as $$
declare
  v_today       jsonb;
  v_week        jsonb;
  v_month       jsonb;
  v_pending     int;
begin
  -- Hoy
  select jsonb_build_object(
    'orders',      count(*),
    'revenue_usd', coalesce(sum(total_usd) filter (where status != 'cancelada'), 0),
    'revenue_bs',  coalesce(sum(total_bs)  filter (where status != 'cancelada'), 0)
  ) into v_today
  from public.orders
  where created_at >= date_trunc('day', now());

  -- Esta semana
  select jsonb_build_object(
    'orders',      count(*),
    'revenue_usd', coalesce(sum(total_usd) filter (where status != 'cancelada'), 0),
    'revenue_bs',  coalesce(sum(total_bs)  filter (where status != 'cancelada'), 0)
  ) into v_week
  from public.orders
  where created_at >= date_trunc('week', now());

  -- Este mes
  select jsonb_build_object(
    'orders',      count(*),
    'revenue_usd', coalesce(sum(total_usd) filter (where status != 'cancelada'), 0),
    'revenue_bs',  coalesce(sum(total_bs)  filter (where status != 'cancelada'), 0)
  ) into v_month
  from public.orders
  where created_at >= date_trunc('month', now());

  -- Órdenes pendientes de verificación
  select count(*) into v_pending
  from public.orders
  where status = 'pendiente_verificacion';

  return jsonb_build_object(
    'today',   v_today,
    'week',    v_week,
    'month',   v_month,
    'pending_verification', v_pending
  );
end;
$$;

-- RLS en vistas: solo admins
-- (Las vistas heredan las políticas de las tablas base,
--  pero como son vistas agregadas agregamos función con security definer)
