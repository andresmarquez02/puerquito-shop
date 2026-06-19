'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';

type PaymentMethodForm = {
  type: 'pago_movil' | 'transferencia';
  label: string;
  bank_name: string;
  phone: string;
  id_number: string;
  account_number: string;
  account_type: string;
  account_holder: string;
  rif: string;
  instructions: string;
  is_active: boolean;
};

const EMPTY: PaymentMethodForm = {
  type: 'pago_movil', label: '', bank_name: '', phone: '', id_number: '',
  account_number: '', account_type: 'corriente', account_holder: '', rif: '',
  instructions: '', is_active: true,
};

export function PaymentMethodsAdmin({ methods }: { methods: any[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState<PaymentMethodForm>(EMPTY);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload: any = {
      type: form.type,
      label: form.label,
      bank_name: form.bank_name || null,
      instructions: form.instructions || null,
      is_active: form.is_active,
    };
    if (form.type === 'pago_movil') {
      payload.phone = form.phone || null;
      payload.id_number = form.id_number || null;
    } else {
      payload.account_number = form.account_number || null;
      payload.account_type = form.account_type || null;
      payload.account_holder = form.account_holder || null;
      payload.rif = form.rif || null;
    }
    await supabase.from('payment_methods').insert(payload);
    router.refresh();
    setForm(EMPTY);
  }

  async function toggle(id: string, is_active: boolean) {
    await supabase.from('payment_methods').update({ is_active }).eq('id', id);
    router.refresh();
  }

  async function del(id: string) {
    if (!confirm('¿Eliminar este método?')) return;
    await supabase.from('payment_methods').delete().eq('id', id);
    router.refresh();
  }

  return (
    <>
      <Card><CardContent className="p-6">
        <form onSubmit={save} className="grid gap-3 md:grid-cols-3">
          <div className="grid gap-1.5"><Label>Tipo</Label>
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
              <option value="pago_movil">Pago móvil</option>
              <option value="transferencia">Transferencia</option>
            </Select>
          </div>
          <div className="grid gap-1.5"><Label>Etiqueta</Label><Input required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Ej: Banesco Principal" /></div>
          <div className="grid gap-1.5"><Label>Banco</Label><Input value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} /></div>

          {form.type === 'pago_movil' ? (
            <>
              <div className="grid gap-1.5"><Label>Teléfono</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label>Cédula / RIF</Label><Input required value={form.id_number} onChange={(e) => setForm({ ...form, id_number: e.target.value })} /></div>
            </>
          ) : (
            <>
              <div className="grid gap-1.5"><Label>Nº de cuenta</Label><Input required value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label>Tipo</Label>
                <Select value={form.account_type} onChange={(e) => setForm({ ...form, account_type: e.target.value })}>
                  <option value="corriente">Corriente</option>
                  <option value="ahorro">Ahorro</option>
                </Select>
              </div>
              <div className="grid gap-1.5"><Label>Titular</Label><Input required value={form.account_holder} onChange={(e) => setForm({ ...form, account_holder: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label>RIF</Label><Input value={form.rif} onChange={(e) => setForm({ ...form, rif: e.target.value })} /></div>
            </>
          )}

          <div className="grid gap-1.5 md:col-span-3"><Label>Instrucciones</Label><Input value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} /></div>
          <div className="md:col-span-3"><Button type="submit">Agregar</Button></div>
        </form>
      </CardContent></Card>

      <Card><CardContent className="p-0"><Table>
        <THead><TR><TH>Tipo</TH><TH>Etiqueta</TH><TH>Banco</TH><TH>Detalle</TH><TH>Titular</TH><TH>Activo</TH><TH></TH></TR></THead>
        <TBody>
          {methods.map((m) => (
            <TR key={m.id}>
              <TD>{m.type}</TD>
              <TD>{m.label}</TD>
              <TD>{m.bank_name ?? '—'}</TD>
              <TD>{m.type === 'pago_movil' ? m.phone : m.account_number}</TD>
              <TD>{m.type === 'pago_movil' ? m.id_number : m.account_holder}</TD>
              <TD><input type="checkbox" checked={!!m.is_active} onChange={(e) => toggle(m.id, e.target.checked)} /></TD>
              <TD><Button variant="ghost" size="sm" onClick={() => del(m.id)}>Eliminar</Button></TD>
            </TR>
          ))}
        </TBody>
      </Table></CardContent></Card>
    </>
  );
}
