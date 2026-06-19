'use client';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { LogOut } from 'lucide-react';

export function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  async function logout() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm text-destructive hover:bg-muted"
    >
      <LogOut className="h-4 w-4" /> Cerrar sesión
    </button>
  );
}
