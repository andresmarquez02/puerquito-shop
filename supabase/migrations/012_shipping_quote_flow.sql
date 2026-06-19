-- ============================================================
-- 012_shipping_quote_flow.sql
-- Añade flujo de cotización de envío manual por el admin
-- ============================================================

-- Nuevos estados: la orden nace esperando cotización, y queda "pendiente_pago"
-- una vez que el admin fija el shipping_usd.
alter type order_status add value if not exists 'awaiting_shipping_quote' before 'pendiente_verificacion';
alter type order_status add value if not exists 'pendiente_pago' before 'pendiente_verificacion';

-- El método de pago ya no se elige en el checkout, sino al momento de pagar
-- después de recibir la cotización. Debe permitir null temporalmente.
alter table public.orders alter column payment_method drop not null;

-- Timestamp de cuándo el admin envió la cotización.
alter table public.orders add column if not exists shipping_quoted_at timestamptz;
