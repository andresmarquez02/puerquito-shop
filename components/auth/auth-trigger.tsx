'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AuthModal } from './auth-modal';

export function AuthTrigger() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => { setMode('login'); setOpen(true); }}>Entrar</Button>
      <Button size="sm" onClick={() => { setMode('register'); setOpen(true); }}>Registro</Button>
      <AuthModal open={open} onOpenChange={setOpen} initialMode={mode} />
    </>
  );
}
