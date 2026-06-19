-- ============================================================
-- 016_remove_ebay_and_mercadopago.sql
-- Eliminamos integración con eBay y MercadoPago.
--   - Filas con product_source='ebay' en cart/wishlist/order_items/products_cache se borran.
--   - Settings de eBay y MercadoPago se borran.
--   - El enum payment_method_type conserva 'mercadopago' para no romper órdenes históricas.
-- ============================================================

-- 1) Borrar filas con product_source='ebay'
delete from public.cart_items     where product_source = 'ebay';
delete from public.wishlist_items where product_source = 'ebay';
delete from public.order_items    where product_source = 'ebay';
delete from public.products_cache where source = 'ebay';

-- 2) Recrear CHECK constraints para permitir sólo 'amazon'
alter table public.cart_items     drop constraint if exists cart_items_product_source_check;
alter table public.cart_items     add  constraint cart_items_product_source_check
  check (product_source in ('amazon'));

alter table public.wishlist_items drop constraint if exists wishlist_items_product_source_check;
alter table public.wishlist_items add  constraint wishlist_items_product_source_check
  check (product_source in ('amazon'));

alter table public.order_items    drop constraint if exists order_items_product_source_check;
alter table public.order_items    add  constraint order_items_product_source_check
  check (product_source in ('amazon'));

alter table public.products_cache drop constraint if exists products_cache_source_check;
alter table public.products_cache add  constraint products_cache_source_check
  check (source in ('amazon'));

-- 3) Borrar settings de eBay y MercadoPago
delete from public.app_settings where key in (
  'ebay_client_id', 'ebay_client_secret', 'ebay_environment', 'ebay_enabled',
  'mercadopago_enabled', 'mercadopago_public_key', 'mercadopago_access_token'
);

-- 4) Actualizar policy pública de app_settings para no exponer claves que ya no existen.
--    Se recrea sin las claves de MercadoPago.
drop policy if exists "Settings públicos visibles para todos" on public.app_settings;
create policy "Settings públicos visibles para todos"
  on public.app_settings for select
  using (
    is_secret = false
    and group_name in ('general', 'texts', 'payments')
    and key in (
      'business_name', 'business_logo_url', 'business_contact_email',
      'business_whatsapp', 'shipping_notice', 'whatsapp_notice',
      'checkout_payment_instructions', 'pago_movil_enabled',
      'transferencia_enabled', 'stripe_enabled',
      'stripe_publishable_key'
    )
  );
