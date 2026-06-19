'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PackageCheck } from 'lucide-react';

export function MarkReceivedButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit() {
    start(async () => {
      setErr(null);
      const res = await fetch(`/api/orders/${orderId}/receive`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) { setErr(data.error ?? 'Error'); return; }
      router.refresh();
    });
  }

  if (!confirming) {
    return (
      <Button onClick={() => setConfirming(true)} size="lg" className="gap-2">
        <PackageCheck className="h-4 w-4" /> Marcar como recibido
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <p className="text-sm font-medium">¿Confirmas que recibiste el pedido?</p>
      <div className="flex gap-2">
        <Button onClick={submit} disabled={pending} size="sm">
          {pending ? 'Confirmando…' : 'Sí, lo recibí'}
        </Button>
        <Button onClick={() => setConfirming(false)} variant="ghost" size="sm" disabled={pending}>
          Cancelar
        </Button>
      </div>
      {err && <p className="text-xs text-destructive">{err}</p>}
    </div>
  );
}
