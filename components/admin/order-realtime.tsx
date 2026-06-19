'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function AdminOrderRealtime() {
  const router = useRouter();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const ch = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        const total = (payload.new as any).total_usd;
        setToast(`Nueva orden: $${Number(total).toFixed(2)}`);
        router.refresh();
        setTimeout(() => setToast(null), 5000);
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [router]);

  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-50 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg">
      {toast}
    </div>
  );
}
