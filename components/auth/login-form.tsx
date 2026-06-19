'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PasswordInput } from '@/components/auth/password-input';

type Props = {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
  redirectTo?: string;
};

export function LoginForm({ onSuccess, onSwitchToRegister, redirectTo }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const to = redirectTo || params.get('redirect_to') || '/dashboard';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    onSuccess?.();
    router.push(to); router.refresh();
  }

  async function google() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/api/auth/callback?redirect_to=${to}` },
    });
  }

  return (
    <div>
      <h2 className="font-serif text-2xl tracking-tight md:text-3xl">Bienvenido de vuelta</h2>
      <p className="mt-1 text-sm text-muted-foreground">Inicia sesión en tu cuenta de Puerquito</p>

      <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Correo electrónico</label>
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
            className="w-full rounded-xl border-[1.5px] border-border bg-card px-3.5 py-3 text-sm outline-none transition focus:border-secondary focus:ring-4 focus:ring-secondary/20"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-muted-foreground">Contraseña</label>
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">¿Olvidaste tu contraseña?</Link>
          </div>
          <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
        </div>
        {err && <p className="text-sm text-[hsl(var(--brand-6))]">{err}</p>}
        <button
          type="submit" disabled={loading}
          className="mt-1 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-60"
        >
          {loading ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-[hsl(var(--border)/0.6)]" />o<span className="h-px flex-1 bg-[hsl(var(--border)/0.6)]" />
      </div>

      <button
        type="button" onClick={google}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-border bg-card py-3 text-sm font-medium transition hover:bg-muted/40"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        Continuar con Google
      </button>

      {onSwitchToRegister && (
        <p className="mt-5 text-center text-sm text-muted-foreground">
          ¿No tienes cuenta?{' '}
          <button type="button" onClick={onSwitchToRegister} className="font-semibold text-primary hover:underline">
            Regístrate
          </button>
        </p>
      )}
    </div>
  );
}
