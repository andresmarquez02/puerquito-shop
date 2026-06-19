'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';

type Initial = { full_name: string; phone: string; address: string; city: string; state: string };

export function CompleteProfileForm({ initial, redirectTo }: { initial: Initial; redirectTo: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.phone.trim()) { setErr('El teléfono es obligatorio.'); return; }
    setLoading(true); setErr(null);
    try {
      const { data: { user }, error: userErr } = await supabase.auth.getUser();
      if (userErr || !user) { setErr('Sesión expirada. Vuelve a iniciar sesión.'); return; }
      const payload = {
        phone: form.phone.trim(),
        address: form.address,
        city: form.city,
        state: form.state,
      };
      const { data, error } = await supabase
        .from('profiles').update(payload).eq('id', user.id).select().single();
      if (error) { console.error('update profile error', error); setErr(error.message); return; }
      if (!data) { setErr('No se pudo guardar (sin permisos).'); return; }
      router.push(redirectTo);
      router.refresh();
    } catch (e: any) {
      console.error('submit error', e);
      setErr(e?.message ?? 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="grid gap-1.5"><Label>Teléfono (con código país) *</Label>
        <Input required placeholder="+58 412 1234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div className="grid gap-1.5"><Label>Dirección</Label>
        <AddressAutocomplete
          value={{ address: form.address, city: form.city, state: form.state }}
          onChange={(p) => setForm({ ...form, address: p.address, city: p.city, state: p.state })}
        />
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" disabled={loading}>{loading ? 'Guardando…' : 'Continuar'}</Button>
    </form>
  );
}
