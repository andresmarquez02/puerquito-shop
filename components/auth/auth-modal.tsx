'use client';
import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';
import { Logo } from '@/components/logo';
import { cn } from '@/lib/utils/cn';

type Mode = 'login' | 'register';

export function AuthModal({
  open,
  onOpenChange,
  initialMode = 'login',
  redirectTo,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialMode?: Mode;
  redirectTo?: string;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);

  function close() { onOpenChange(false); }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (v) setMode(initialMode); }}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogTitle className="sr-only">{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</DialogTitle>
        <DialogDescription className="sr-only">
          {mode === 'login' ? 'Ingresa a tu cuenta de Puerquito Shop.' : 'Regístrate en Puerquito Shop.'}
        </DialogDescription>

        <div className="flex items-center gap-2 font-serif text-2xl tracking-tight">
          <Logo size={28} />
          <span>
            <span className="text-primary">Puerqui</span>
            <span className="text-[hsl(var(--brand-6))]">to</span>
          </span>
        </div>

        <div className="flex border-b-2 border-[hsl(var(--border)/0.6)]">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={cn(
              'flex-1 pb-2.5 text-center text-sm font-semibold transition -mb-[2px]',
              mode === 'login' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={cn(
              'flex-1 pb-2.5 text-center text-sm font-semibold transition -mb-[2px]',
              mode === 'register' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Registrarme
          </button>
        </div>

        <div className="mt-2">
          {mode === 'login' ? (
            <LoginForm onSuccess={close} onSwitchToRegister={() => setMode('register')} redirectTo={redirectTo} />
          ) : (
            <RegisterForm onSuccess={close} onSwitchToLogin={() => setMode('login')} redirectTo={redirectTo} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
