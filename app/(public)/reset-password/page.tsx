'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Logo } from '@/components/logo';
import { PasswordInput } from '@/components/auth/password-input';

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // The recovery token arrives as code in the URL; Supabase auto-exchanges it in detectSessionInUrl mode.
    supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase.auth]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) { setErr('Mínimo 6 caracteres.'); return; }
    if (password !== confirm) { setErr('Las contraseñas no coinciden.'); return; }
    setLoading(true); setErr(null);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    setOk(true);
    setTimeout(() => router.push('/dashboard'), 1500);
  }

  return (
    <div className="mx-auto flex max-w-md flex-col py-10">
      <div className="rounded-[20px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-8 shadow-sm">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl tracking-tight">
          <Logo size={28} />
          <span>
            <span className="text-primary">Puerqui</span>
            <span className="text-[hsl(var(--brand-6))]">to</span>
          </span>
        </Link>

        <h1 className="mt-7 font-serif text-3xl tracking-tight">Nueva contraseña</h1>
        <p className="mt-1 text-sm text-muted-foreground">Elige una contraseña segura para tu cuenta.</p>

        {ok ? (
          <div className="mt-6 rounded-xl border-[1.5px] border-primary bg-[hsl(var(--brand-2)/0.25)] p-4 text-sm">
            <p className="font-semibold">Contraseña actualizada ✔</p>
            <p className="mt-1 text-muted-foreground">Redirigiendo a tu cuenta…</p>
          </div>
        ) : !ready ? (
          <p className="mt-6 text-sm text-muted-foreground">Validando el enlace de recuperación…</p>
        ) : (
          <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Contraseña nueva</label>
              <PasswordInput required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="Mín. 6 caracteres" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Confirmar contraseña</label>
              <PasswordInput required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Repite la contraseña" />
            </div>
            {err && <p className="text-sm text-[hsl(var(--brand-6))]">{err}</p>}
            <button type="submit" disabled={loading} className="mt-1 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-60">
              {loading ? 'Guardando…' : 'Actualizar contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
