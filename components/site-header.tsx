import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, Shield, Home, Search, Heart, TrendingUp } from 'lucide-react';
import { Logo } from '@/components/logo';
import { getEffectiveRate } from '@/lib/exchange-rate';
import { getSetting } from '@/lib/supabase/settings';
import { AuthTrigger } from '@/components/auth/auth-trigger';

export async function SiteHeader() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const businessName = (await getSetting('business_name').catch(() => null)) || 'Puerquito Shop';

  let rateLine: { effective: string; base: string; surcharge: number } | null = null;
  try {
    const r = await getEffectiveRate();
    rateLine = { effective: r.effective.toFixed(2), base: r.base.toFixed(2), surcharge: r.surcharge_percent };
  } catch { /* sin tasa */ }

  let itemsCount = 0;
  let isAdmin = false;
  if (user) {
    const { count } = await supabase.from('cart_items').select('id', { count: 'exact', head: true }).eq('user_id', user.id);
    itemsCount = count ?? 0;
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    isAdmin = prof?.role === 'admin';
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[hsl(var(--border)/0.6)] bg-background/90 backdrop-blur-md">
      {/* Mobile rate strip — pequeño, app-like */}
      {rateLine && (
        <div className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-[hsl(var(--brand-7))] to-[hsl(var(--brand-3)/0.7)] px-4 py-1 text-[11px] font-medium text-foreground/80 md:hidden">
          <TrendingUp className="h-3 w-3 text-[hsl(var(--brand-6))]" />
          <span>1 USD = Bs. {rateLine.effective}</span>
          <span className="text-muted-foreground">· base {rateLine.base} +{rateLine.surcharge}%</span>
        </div>
      )}

      <div className="container flex h-14 items-center justify-between gap-3 md:h-16 md:gap-4">
        <Link href="/" className="flex items-center gap-2 font-serif text-xl tracking-tight md:text-2xl">
          <Logo size={28} />
          {businessName === 'Puerquito Shop' ? (
            <span className="leading-none">
              <span className="text-primary">Puerqui</span>
              <span className="text-[hsl(var(--brand-6))]">to</span>
            </span>
          ) : (
            <span>{businessName}</span>
          )}
        </Link>

        {/* Desktop rate */}
        {rateLine && (
          <div className="hidden flex-1 text-xs text-muted-foreground lg:block">
            1 USD = Bs. {rateLine.base} + {rateLine.surcharge}% = Bs. {rateLine.effective}
          </div>
        )}

        <nav className="flex items-center gap-1 sm:gap-2">
          {/* Desktop only — en mobile vive en el bottom nav */}
          <Button asChild variant="ghost" size="sm" className="hidden gap-1.5 md:inline-flex">
            <Link href="/"><Home className="h-4 w-4" /> Inicio</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="hidden gap-1.5 md:inline-flex">
            <Link href="/search"><Search className="h-4 w-4" /> Buscar</Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
            <Link href="/wishlist" aria-label="Favoritos"><Heart className="h-5 w-5" /></Link>
          </Button>

          {/* Carrito siempre visible — el ícono más usado */}
          <Button asChild variant="ghost" size="icon" className="relative">
            <Link href="/cart" aria-label="Carrito">
              <ShoppingCart className="h-5 w-5" />
              {itemsCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[hsl(var(--brand-6))] px-1 text-[10px] font-bold text-white shadow-sm">
                  {itemsCount > 9 ? '9+' : itemsCount}
                </span>
              )}
            </Link>
          </Button>

          {user ? (
            <>
              {isAdmin && (
                <Button asChild variant="secondary" size="sm" className="hidden md:inline-flex">
                  <Link href="/admin"><Shield className="mr-1 h-4 w-4" /> Admin</Link>
                </Button>
              )}
              <Button asChild variant="outline" size="sm" className="hidden md:inline-flex">
                <Link href="/dashboard"><User className="mr-1 h-4 w-4" /> Mi cuenta</Link>
              </Button>
              {/* Avatar en mobile que va al dashboard */}
              <Link
                href="/dashboard/profile"
                aria-label="Mi perfil"
                className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-[hsl(var(--brand-1)/0.8)] text-sm font-bold text-primary-foreground shadow-sm md:hidden"
              >
                {(() => {
                  const photo = (user.user_metadata?.avatar_url as string | undefined) || (user.user_metadata?.picture as string | undefined);
                  return photo
                    ? <img src={photo} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    : (user.email ?? '?').slice(0, 1).toUpperCase();
                })()}
              </Link>
            </>
          ) : (
            <AuthTrigger />
          )}
        </nav>
      </div>
    </header>
  );
}
