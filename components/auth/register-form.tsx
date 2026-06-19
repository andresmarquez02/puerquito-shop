'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';
import { PasswordInput } from '@/components/auth/password-input';

type Props = {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
  redirectTo?: string;
};

export function RegisterForm({ onSuccess, onSwitchToLogin, redirectTo }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({ email: '', password: '', confirm_password: '', full_name: '', phone: '', address: '', city: '', state: '' });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const to = redirectTo || '/dashboard';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.phone.trim()) { setErr('El número de teléfono es obligatorio.'); return; }
    if (form.password.length < 6) { setErr('La contraseña debe tener al menos 6 caracteres.'); return; }
    if (form.password !== form.confirm_password) { setErr('Las contraseñas no coinciden.'); return; }
    setLoading(true); setErr(null);
    const { data, error } = await supabase.auth.signUp({
      email: form.email, password: form.password,
      options: {
        data: { full_name: form.full_name, phone: form.phone, address: form.address, city: form.city, state: form.state },
        emailRedirectTo: `${location.origin}/api/auth/callback?redirect_to=${to}`,
      },
    });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    if (data.user && data.session) {
      await supabase.from('profiles').update({
        full_name: form.full_name, phone: form.phone, address: form.address, city: form.city, state: form.state,
      }).eq('id', data.user.id);
      onSuccess?.();
      router.push(to); router.refresh();
      return;
    }
    setSent(true);
  }

  async function google() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/api/auth/callback?redirect_to=${to}` },
    });
  }

  const fieldCls = 'w-full rounded-xl border-[1.5px] border-border bg-card px-3.5 py-3 text-sm outline-none transition focus:border-secondary focus:ring-4 focus:ring-secondary/20';

  if (sent) {
    return (
      <div className="rounded-xl border-[1.5px] border-primary bg-[hsl(var(--brand-2)/0.25)] p-5 text-sm">
        <p className="font-semibold">Revisa tu correo ✉️</p>
        <p className="mt-1 text-muted-foreground">
          Te enviamos un enlace de verificación a <strong>{form.email}</strong>. Haz clic para activar tu cuenta.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-serif text-2xl tracking-tight md:text-3xl">Crea tu cuenta</h2>
      <p className="mt-1 text-sm text-muted-foreground">Encuentra las mejores ofertas de Amazon.</p>

      <button
        type="button" onClick={google}
        className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-border bg-card py-3 text-sm font-medium transition hover:bg-muted/40"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        Continuar con Google
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-[hsl(var(--border)/0.6)]" />o con email<span className="h-px flex-1 bg-[hsl(var(--border)/0.6)]" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Nombre completo</label>
          <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={fieldCls} placeholder="Tu nombre" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Correo electrónico</label>
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={fieldCls} placeholder="tu@email.com" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Contraseña</label>
            <PasswordInput required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Mín. 6" autoComplete="new-password" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Confirmar</label>
            <PasswordInput required minLength={6} value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} placeholder="Repite" autoComplete="new-password" />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Teléfono <span className="text-[hsl(var(--brand-6))]">*</span></label>
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={fieldCls} placeholder="+58 412 1234567" />
          <p className="mt-1 text-[11px] text-muted-foreground">Usado para coordinar la entrega vía WhatsApp.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Dirección</label>
          <AddressAutocomplete
            value={{ address: form.address, city: form.city, state: form.state }}
            onChange={(p) => setForm({ ...form, address: p.address, city: p.city, state: p.state })}
          />
        </div>
        {err && <p className="text-sm text-[hsl(var(--brand-6))]">{err}</p>}
        <button
          type="submit" disabled={loading}
          className="mt-1 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-60"
        >
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          Al crear una cuenta aceptas nuestros <span className="cursor-pointer underline">Términos</span> y <span className="cursor-pointer underline">Privacidad</span>.
        </p>
      </form>

      {onSwitchToLogin && (
        <p className="mt-5 text-center text-sm text-muted-foreground">
          ¿Ya tienes cuenta?{' '}
          <button type="button" onClick={onSwitchToLogin} className="font-semibold text-primary hover:underline">
            Inicia sesión
          </button>
        </p>
      )}
    </div>
  );
}
