'use client';
import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Logo } from '@/components/logo';
import { ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    setSent(true);
  }

  return (
    <div className="mx-auto flex max-w-md flex-col py-10">
      <div className="rounded-[20px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-8 shadow-sm">
        <Link href="/login" className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a iniciar sesión
        </Link>

        <Link href="/" className="flex items-center gap-2 font-serif text-2xl tracking-tight">
          <Logo size={28} />
          <span>
            <span className="text-primary">Puerqui</span>
            <span className="text-[hsl(var(--brand-6))]">to</span>
          </span>
        </Link>

        <h1 className="mt-7 font-serif text-3xl tracking-tight">Recuperar contraseña</h1>
        <p className="mt-1 text-sm text-muted-foreground">Te enviaremos un enlace a tu correo para restablecerla.</p>

        {sent ? (
          <div className="mt-6 rounded-xl border-[1.5px] border-primary bg-[hsl(var(--brand-2)/0.25)] p-4 text-sm">
            <p className="font-semibold">Revisa tu correo ✉️</p>
            <p className="mt-1 text-muted-foreground">Si existe una cuenta con <strong>{email}</strong>, te enviamos un enlace para restablecer la contraseña.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Correo electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full rounded-xl border-[1.5px] border-border bg-card px-3.5 py-3 text-sm outline-none transition focus:border-secondary focus:ring-4 focus:ring-secondary/20"
              />
            </div>
            {err && <p className="text-sm text-[hsl(var(--brand-6))]">{err}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-60"
            >
              {loading ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
