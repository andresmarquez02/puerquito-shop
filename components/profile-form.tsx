'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';
import { Lock, Sun, Moon, Monitor, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useTheme, type Theme } from '@/components/theme-provider';

export function ProfileForm({
  profile,
  email,
  hasPassword,
}: {
  profile: any;
  email: string;
  hasPassword: boolean;
}) {
  const supabase = createClient();
  const { theme, setTheme } = useTheme();

  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    address: profile?.address ?? '',
    city: profile?.city ?? '',
    state: profile?.state ?? '',
  });
  const [status, setStatus] = useState<string | null>(null);

  const [pwd, setPwd] = useState({ next: '', confirm: '' });
  const [pwdStatus, setPwdStatus] = useState<string | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus('Guardando…');
    const { error } = await supabase.from('profiles').update(form).eq('id', profile.id);
    setStatus(error ? 'Error: ' + error.message : 'Guardado ✓');
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdStatus(null);
    if (pwd.next.length < 8) { setPwdStatus('Mínimo 8 caracteres'); return; }
    if (pwd.next !== pwd.confirm) { setPwdStatus('Las contraseñas no coinciden'); return; }
    setPwdLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwd.next });
    setPwdLoading(false);
    if (error) { setPwdStatus('Error: ' + error.message); return; }
    setPwd({ next: '', confirm: '' });
    setPwdStatus('Contraseña actualizada ✓');
  }

  const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Claro', icon: Sun },
    { value: 'dark', label: 'Oscuro', icon: Moon },
    { value: 'system', label: 'Sistema', icon: Monitor },
  ];

  return (
    <div className="grid gap-4">
      <Card><CardContent className="p-6">
        <form onSubmit={save} className="grid gap-3">
          <div className="grid gap-1.5"><Label>Email</Label><Input value={email} disabled /></div>
          <div className="grid gap-1.5"><Label>Nombre completo</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
          <div className="grid gap-1.5"><Label>Teléfono</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="grid gap-1.5">
            <Label>Dirección</Label>
            <AddressAutocomplete
              value={{ address: form.address, city: form.city, state: form.state }}
              onChange={(p) => setForm({ ...form, address: p.address, city: p.city, state: p.state })}
              placeholder="Busca tu dirección o ciudad…"
            />
          </div>
          <Button type="submit">Guardar</Button>
          {status && <p className="text-sm text-muted-foreground">{status}</p>}
        </form>
      </CardContent></Card>

      <Card><CardContent className="p-6">
        <div className="grid gap-4">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold">Preferencias</h2>
          </div>
          <div className="grid gap-2">
            <Label className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Sun className="h-3.5 w-3.5" /> Tema
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-xl border-2 px-3 py-3 text-xs font-semibold transition',
                      active
                        ? 'border-primary bg-primary/10 text-primary shadow-[0_4px_18px_-10px_hsl(var(--primary)/0.6)]'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent></Card>

      {hasPassword && (
        <Card><CardContent className="p-6">
          <form onSubmit={changePassword} className="grid gap-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold">Cambiar contraseña</h2>
            </div>
            <div className="grid gap-1.5">
              <Label>Nueva contraseña</Label>
              <Input type="password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} autoComplete="new-password" />
            </div>
            <div className="grid gap-1.5">
              <Label>Confirmar contraseña</Label>
              <Input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} autoComplete="new-password" />
            </div>
            <Button type="submit" disabled={pwdLoading}>{pwdLoading ? 'Guardando…' : 'Actualizar contraseña'}</Button>
            {pwdStatus && <p className="text-sm text-muted-foreground">{pwdStatus}</p>}
          </form>
        </CardContent></Card>
      )}
    </div>
  );
}
