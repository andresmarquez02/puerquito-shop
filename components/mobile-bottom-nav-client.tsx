'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Heart, ShoppingBag, Package, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AuthModal } from '@/components/auth/auth-modal';

type Tab = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean; needsAuth?: boolean; kind?: 'cart' | 'wishlist' };

const TABS: Tab[] = [
  { href: '/', label: 'Inicio', icon: Home, match: (p) => p === '/' },
  { href: '/search', label: 'Buscar', icon: Search, match: (p) => p.startsWith('/search') },
  { href: '/wishlist', label: 'Favoritos', icon: Heart, match: (p) => p.startsWith('/wishlist'), kind: 'wishlist' },
  { href: '/cart', label: 'Carrito', icon: ShoppingBag, match: (p) => p.startsWith('/cart'), kind: 'cart' },
  { href: '/dashboard', label: 'Órdenes', icon: Package, match: (p) => p.startsWith('/dashboard') || p.startsWith('/admin'), needsAuth: true },
];

export function MobileBottomNavClient({ isAuthed, cartCount, wishlistCount }: { isAuthed: boolean; cartCount: number; wishlistCount: number }) {
  const pathname = usePathname();
  const [authOpen, setAuthOpen] = useState(false);

  const onAuthRoute = /^\/(login|register|forgot-password|reset-password)/.test(pathname);
  if (onAuthRoute) return null;

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[hsl(var(--border)/0.5)] bg-background/95 pb-[max(env(safe-area-inset-bottom),4px)] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {TABS.map((tab) => {
            const active = tab.match(pathname);
            const Icon = tab.icon;
            const showCartBadge = tab.kind === 'cart' && cartCount > 0;
            const showWishlistDot = tab.kind === 'wishlist' && wishlistCount > 0;
            const handle = (e: React.MouseEvent) => {
              if (tab.needsAuth && !isAuthed) {
                e.preventDefault();
                setAuthOpen(true);
              }
            };
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={handle}
                className={cn(
                  'group relative flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition',
                  active ? 'text-primary' : 'text-muted-foreground active:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'relative flex h-9 w-14 items-center justify-center rounded-full transition-all duration-200',
                    active && 'bg-[hsl(var(--brand-3)/0.55)] scale-105',
                  )}
                >
                  <Icon className="h-[20px] w-[20px]" strokeWidth={active ? 2.4 : 1.9} />
                  {showCartBadge && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[hsl(var(--brand-6))] px-1 text-[9px] font-bold text-white">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                  {showWishlistDot && (
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[hsl(var(--brand-6))] ring-2 ring-background" aria-hidden />
                  )}
                </span>
                <span className={cn('transition', active && 'text-primary')}>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} initialMode="login" redirectTo="/dashboard" />
    </>
  );
}
