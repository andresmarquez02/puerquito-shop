'use client';
import { useState, useTransition } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const GROUPS: { title: string; fields: { key: string; label: string; secret?: boolean; help?: string }[] }[] = [
  {
    title: 'Negocio',
    fields: [
      { key: 'business_name', label: 'Nombre del negocio' },
      { key: 'business_logo_url', label: 'URL del logo' },
      { key: 'shipping_notice', label: 'Aviso de envío' },
    ],
  },
  {
    title: 'Stripe',
    fields: [
      { key: 'stripe_publishable_key', label: 'Publishable key (pk_…)' },
      { key: 'stripe_secret_key', label: 'Secret key (sk_…)', secret: true },
    ],
  },
  {
    title: 'Precios y márgenes',
    fields: [
      { key: 'pricing_handling_fee_percent', label: 'Handling fee (%)', help: 'Tu margen por gestionar la compra. Default 12%' },
      { key: 'pricing_profit_margin_percent', label: 'Margen de ganancia (%)', help: 'Se aplica sobre (precio + handling + envío). Default 20%' },
      { key: 'pricing_gateway_fee_percent', label: 'Comisión pasarela (%)', help: 'Stripe ≈ 4%. Se cobra al cliente.' },
      { key: 'pricing_default_item_weight_g', label: 'Peso por defecto (gramos)', help: 'Si la fuente no reporta peso. Default 500g' },
      { key: 'pricing_min_order_usd', label: 'Pedido mínimo (USD)', help: 'Default $25. Los carritos por debajo no pueden hacer checkout.' },
    ],
  },
  {
    title: 'Plan de pago 50/50',
    fields: [
      { key: 'payment_split_enabled', label: 'Habilitar pago en 2 partes', help: 'true / false. Si es true, el cliente puede elegir pagar 50% ahora y 50% al llegar a Venezuela.' },
      { key: 'payment_split_min_order_usd', label: 'Mínimo para 50/50 (USD)', help: 'Default $40. Pedidos menores solo pueden pagar al 100%.' },
    ],
  },
  {
    title: 'Tipo de cambio',
    fields: [
      { key: 'exchange_rate_api_url', label: 'API primaria', help: 'Ej: https://ve.dolarapi.com/v1/dolares/paralelo' },
      { key: 'exchange_rate_api_backup_url', label: 'API respaldo (opcional)' },
      { key: 'exchange_rate_manual_override', label: 'Override manual (BsD por USD)' },
      { key: 'conversion_surcharge_percent', label: 'Cargo de conversión (%)', help: 'Ej: 5 → se suma al tipo de cambio' },
    ],
  },
  {
    title: 'Notificaciones',
    fields: [
      { key: 'webhook_n8n_url', label: 'Webhook n8n (WhatsApp)', help: 'Opcional. Si está vacío, se omite silenciosamente.' },
      { key: 'resend_api_key', label: 'Resend API key', secret: true },
      { key: 'notification_email_from', label: 'Email FROM' },
    ],
  },
];

export function SettingsForm({ initial }: { initial: Record<string, string | null> }) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const o: Record<string, string> = {};
    for (const k in initial) o[k] = initial[k] ?? '';
    return o;
  });
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<string | null>(null);

  function save() {
    start(async () => {
      setStatus('Guardando…');
      const res = await fetch('/api/admin/settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      setStatus(res.ok ? 'Guardado ✓' : 'Error al guardar');
    });
  }

  return (
    <div className="grid gap-4">
      {GROUPS.map((g) => (
        <Card key={g.title}><CardContent className="grid gap-3 p-6">
          <h2 className="font-semibold">{g.title}</h2>
          {g.fields.map((f) => (
            <div key={f.key} className="grid gap-1.5">
              <Label>{f.label}</Label>
              <Input
                type={f.secret ? 'password' : 'text'}
                value={values[f.key] ?? ''}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
              {f.help && <p className="text-xs text-muted-foreground">{f.help}</p>}
            </div>
          ))}
        </CardContent></Card>
      ))}
      <div className="flex items-center gap-3">
        <Button onClick={save} disabled={pending}>{pending ? 'Guardando…' : 'Guardar todo'}</Button>
        {status && <span className="text-sm text-muted-foreground">{status}</span>}
      </div>
    </div>
  );
}
