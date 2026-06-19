-- ============================================================
-- 007_settings.sql
-- Configuración global de la aplicación (dashboard admin)
-- Todas las API keys y configuraciones sensibles se guardan aquí,
-- NUNCA en variables de entorno hardcodeadas en el código.
-- ============================================================

create table if not exists public.app_settings (
  key          text primary key,
  value        text,
  description  text,
  is_secret    boolean not null default false,   -- si true, ocultar en UI (mostrar como ***)
  group_name   text not null default 'general',  -- para agrupar en dashboard
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.profiles(id) on delete set null
);

create trigger app_settings_updated_at
  before update on public.app_settings
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- Valores iniciales (vacíos, el admin los llena desde el dashboard)
-- ============================================================

insert into public.app_settings (key, value, description, is_secret, group_name) values

  -- Info del negocio
  ('business_name',              'Mi Tienda',          'Nombre del negocio',                      false, 'general'),
  ('business_logo_url',          '',                   'URL del logo',                            false, 'general'),
  ('business_contact_email',     '',                   'Email de contacto',                       false, 'general'),
  ('business_whatsapp',          '',                   'Número WhatsApp del negocio',             false, 'general'),

  -- eBay Browse API
  ('ebay_client_id',             '',  'eBay App Client ID (Browse API)',                          true,  'ebay'),
  ('ebay_client_secret',         '',  'eBay App Client Secret',                                  true,  'ebay'),
  ('ebay_environment',           'production',  'production o sandbox',                          false, 'ebay'),
  ('ebay_enabled',               'true',        'Activar búsqueda en eBay',                      false, 'ebay'),

  -- Amazon PA-API (scraping activado por defecto)
  ('amazon_scraping_enabled',    'true',        'Usar scraping para Amazon',                     false, 'amazon'),
  ('amazon_paapi_enabled',       'false',       'Usar PA-API oficial de Amazon',                 false, 'amazon'),
  ('amazon_paapi_access_key',    '',            'Amazon PA-API Access Key',                      true,  'amazon'),
  ('amazon_paapi_secret_key',    '',            'Amazon PA-API Secret Key',                      true,  'amazon'),
  ('amazon_paapi_associate_tag', '',            'Amazon Associate Tag',                          false, 'amazon'),
  ('amazon_paapi_marketplace',   'www.amazon.com', 'Marketplace de Amazon',                     false, 'amazon'),

  -- Tipo de cambio
  ('exchange_rate_api_url',      'https://ve.dolarapi.com/v1/dolares/paralelo',
                                                'URL de la API del tipo de cambio (configurable por si cambia)',
                                                false, 'exchange_rate'),
  ('exchange_rate_api_backup_url', '',          'URL de respaldo si la principal falla',         false, 'exchange_rate'),
  ('exchange_rate_manual_override', '',         'Tipo de cambio manual (dejar vacío para usar API)',
                                                false, 'exchange_rate'),
  ('conversion_surcharge_percent', '5',         '% adicional por conversión bancaria (costo de pasar divisas)',
                                                false, 'exchange_rate'),
  ('exchange_rate_cache_minutes', '30',         'Minutos para cachear el tipo de cambio',        false, 'exchange_rate'),

  -- Stripe
  ('stripe_enabled',             'false',       'Activar pagos con Stripe',                      false, 'payments'),
  ('stripe_publishable_key',     '',            'Stripe Publishable Key (pk_...)',               false, 'payments'),
  ('stripe_secret_key',          '',            'Stripe Secret Key (sk_...)',                    true,  'payments'),
  ('stripe_webhook_secret',      '',            'Stripe Webhook Secret',                         true,  'payments'),

  -- MercadoPago
  ('mercadopago_enabled',        'false',       'Activar pagos con MercadoPago',                 false, 'payments'),
  ('mercadopago_public_key',     '',            'MercadoPago Public Key',                        false, 'payments'),
  ('mercadopago_access_token',   '',            'MercadoPago Access Token',                      true,  'payments'),

  -- Métodos de pago locales
  ('pago_movil_enabled',         'true',        'Activar Pago Móvil',                            false, 'payments'),
  ('transferencia_enabled',      'true',        'Activar Transferencia Bancaria',                false, 'payments'),

  -- Notificaciones
  ('resend_api_key',             '',            'Resend API Key para emails',                    true,  'notifications'),
  ('admin_notification_email',   '',            'Email del admin para notificaciones de nuevas órdenes',
                                                false, 'notifications'),
  ('webhook_n8n_url',            '',            'URL del webhook n8n para WhatsApp (opcional, dejar vacío para desactivar)',
                                                false, 'notifications'),

  -- Textos legales / avisos
  ('shipping_notice',
   'Los productos son enviados con cobro a destino por paqueterías nacionales.',
   'Aviso de envío mostrado al cliente', false, 'texts'),
  ('whatsapp_notice',
   'Te notificaremos el estado de tu compra vía WhatsApp.',
   'Aviso de notificación WhatsApp', false, 'texts'),
  ('checkout_payment_instructions',
   'Una vez realizado el pago, ingresa los datos del comprobante para que podamos verificar tu transacción.',
   'Instrucciones en el checkout', false, 'texts')

on conflict (key) do nothing;

-- Función helper para obtener un setting
create or replace function public.get_setting(p_key text)
returns text language sql stable as $$
  select value from public.app_settings where key = p_key;
$$;

-- RLS: solo admins pueden ver/editar settings
alter table public.app_settings enable row level security;

create policy "Admin gestiona settings"
  on public.app_settings for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Algunos settings son públicos (no secretos, necesarios en el frontend)
create policy "Settings públicos visibles para todos"
  on public.app_settings for select
  using (
    is_secret = false
    and group_name in ('general', 'texts', 'payments')
    and key in (
      'business_name', 'business_logo_url', 'business_contact_email',
      'business_whatsapp', 'shipping_notice', 'whatsapp_notice',
      'checkout_payment_instructions', 'pago_movil_enabled',
      'transferencia_enabled', 'stripe_enabled', 'mercadopago_enabled',
      'stripe_publishable_key', 'mercadopago_public_key'
    )
  );
