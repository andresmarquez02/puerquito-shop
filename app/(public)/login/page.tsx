'use client';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { LoginForm } from '@/components/auth/login-form';

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col py-10">
      <div className="rounded-[20px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-8 shadow-sm">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-serif text-2xl tracking-tight">
            <Logo size={28} />
            <span>
              <span className="text-primary">Puerqui</span>
              <span className="text-[hsl(var(--brand-6))]">to</span>
            </span>
          </Link>
        </div>

        <div className="mb-7 flex border-b-2 border-[hsl(var(--border)/0.6)]">
          <div className="flex-1 border-b-2 border-primary pb-2.5 text-center text-sm font-semibold text-primary -mb-[2px]">Entrar</div>
          <Link href="/register" className="flex-1 pb-2.5 text-center text-sm font-semibold text-muted-foreground transition hover:text-foreground">
            Registrarme
          </Link>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
