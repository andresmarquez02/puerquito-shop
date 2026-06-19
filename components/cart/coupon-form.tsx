'use client';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function CouponForm() {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  async function apply() {
    if (!code) return;
    setStatus('Validando…');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code }),
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.ok) setStatus(`Cupón válido: ${data.coupon.code} (${data.coupon.discount_type === 'percent' ? `${data.coupon.discount_value}%` : `$${data.coupon.discount_value}`})`);
      else setStatus(data.error ?? 'Cupón inválido');
    } catch { setStatus('Error al validar'); }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">Cupón</label>
      <div className="flex gap-2">
        <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODIGO" />
        <Button type="button" variant="outline" onClick={apply}>Aplicar</Button>
      </div>
      {status && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}
