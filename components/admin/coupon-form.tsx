'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export function CouponAdminForm() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({
    code: '', discount_type: 'percentage', discount_value: 10,
    min_order_usd: '', max_discount_usd: '',
    max_uses_total: '', max_uses_per_user: '1',
    valid_until: '', is_active: true,
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from('coupons').insert({
      code: form.code.toUpperCase(),
      discount_type: form.discount_type,
      discount_value: form.discount_value,
      min_order_usd: form.min_order_usd ? Number(form.min_order_usd) : 0,
      max_discount_usd: form.max_discount_usd ? Number(form.max_discount_usd) : null,
      max_uses_total: form.max_uses_total ? Number(form.max_uses_total) : null,
      max_uses_per_user: Number(form.max_uses_per_user) || 1,
      valid_until: form.valid_until || null,
      is_active: form.is_active,
    });
    router.refresh();
    setForm({ ...form, code: '' });
  }

  return (
    <form onSubmit={save} className="grid gap-3 md:grid-cols-6">
      <div className="grid gap-1.5"><Label>Código</Label><Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
      <div className="grid gap-1.5"><Label>Tipo</Label>
        <Select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })}>
          <option value="percentage">Porcentaje</option>
          <option value="fixed_usd">Monto fijo (USD)</option>
        </Select>
      </div>
      <div className="grid gap-1.5"><Label>Valor</Label><Input type="number" step="0.01" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} /></div>
      <div className="grid gap-1.5"><Label>Mín. orden USD</Label><Input type="number" step="0.01" value={form.min_order_usd} onChange={(e) => setForm({ ...form, min_order_usd: e.target.value })} /></div>
      <div className="grid gap-1.5"><Label>Tope desc. USD</Label><Input type="number" step="0.01" value={form.max_discount_usd} onChange={(e) => setForm({ ...form, max_discount_usd: e.target.value })} /></div>
      <div className="grid gap-1.5"><Label>Máx usos totales</Label><Input type="number" value={form.max_uses_total} onChange={(e) => setForm({ ...form, max_uses_total: e.target.value })} /></div>
      <div className="grid gap-1.5"><Label>Máx por usuario</Label><Input type="number" value={form.max_uses_per_user} onChange={(e) => setForm({ ...form, max_uses_per_user: e.target.value })} /></div>
      <div className="grid gap-1.5"><Label>Vence</Label><Input type="date" value={form.valid_until} onChange={(e) => setForm({ ...form, valid_until: e.target.value })} /></div>
      <div className="md:col-span-6"><Button type="submit">Crear cupón</Button></div>
    </form>
  );
}
