'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, BarChart3, Ticket, CreditCard, Settings,
  Menu, X, ChevronRight, ArrowLeft, ShieldCheck, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type Item = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean };

const ITEMS: Item[] = [
  { href: '/admin', label: 'Panel', icon: LayoutDashboard, match: (p) => p === '/admin' },
  { href: '/admin/orders', label: 'Órdenes', icon: Package, match: (p) => p.startsWith('/admin/orders') },
  { href: '/admin/metrics', label: 'Métricas', icon: BarChart3, match: (p) => p.startsWith('/admin/metrics') },
  { href: '/admin/coupons', label: 'Cupones', icon: Ticket, match: (p) => p.startsWith('/admin/coupons') },
  { href: '/admin/payment-methods', label: 'Métodos de pago', icon: CreditCard, match: (p) => p.startsWith('/admin/payment-methods') },
  { href: '/admin/settings', label: 'Configuración', icon: Settings, match: (p) => p.startsWith('/admin/settings') },
];

export function AdminShell({
  children,
  userName,
  userEmail,
  photoUrl,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
  photoUrl?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const current = ITEMS.find((it) => it.match(pathname))?.label ?? 'Admin';

  const NavList = ({ onPick }: { onPick?: () => void }) => (
    <nav className="flex flex-col gap-1">
      {ITEMS.map((it) => {
        const active = it.match(pathname);
        const Icon = it.icon;
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={onPick}
            className={cn(
              'group relative flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3 text-sm font-medium transition',
              active
                ? 'bg-primary text-primary-foreground shadow-[0_6px_20px_-10px_hsl(var(--primary)/0.8)]'
                : 'text-foreground/80 hover:bg-[hsl(var(--brand-7)/0.6)] hover:text-foreground',
            )}
          >
            <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-[hsl(var(--brand-6))]')} />
            <span className="flex-1">{it.label}</span>
            <ChevronRight className={cn('h-4 w-4 transition', active ? 'text-primary-foreground/70' : 'opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0')} />
          </Link>
        );
      })}
      <Link
        href="/dashboard"
        onClick={onPick}
        className="mt-2 flex items-center gap-3 rounded-xl border border-[hsl(var(--border)/0.6)] px-4 py-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
      >
        <ArrowLeft className="h-[18px] w-[18px]" />
        <span className="flex-1">Volver a la tienda</span>
      </Link>
    </nav>
  );

  const AdminCard = () => (
    <div className="flex items-center gap-3 rounded-2xl border border-[hsl(var(--brand-5)/0.5)] bg-gradient-to-br from-[hsl(var(--brand-3)/0.4)] to-[hsl(var(--brand-7))] p-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white text-sm font-bold text-primary shadow-sm">
        {photoUrl
          ? <img src={photoUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          : (userName || userEmail).slice(0, 1).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--brand-6))]">
          <ShieldCheck className="h-3 w-3" /> Administrador
        </p>
        <p className="truncate text-sm font-semibold">{userName || 'Sin nombre'}</p>
        <p className="truncate text-[11px] text-muted-foreground">{userEmail}</p>
      </div>
    </div>
  );

  return (
    <div className="flex-1 bg-[hsl(var(--brand-7)/0.35)]">
      {/* Mobile sub-header */}
      <div className="sticky top-16 z-30 flex items-center gap-3 border-b border-[hsl(var(--border)/0.6)] bg-background/95 px-4 py-3 backdrop-blur md:hidden">
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[hsl(var(--border)/0.6)] bg-card transition active:scale-95"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--brand-6))]">
            <ShieldCheck className="h-3 w-3" /> Admin
          </p>
          <p className="truncate font-serif text-lg leading-tight tracking-tight">{current}</p>
        </div>
      </div>

      <div className="container grid gap-6 px-4 py-6 md:grid-cols-[260px_1fr] md:gap-8 md:py-10">
        {/* Desktop sidebar */}
        <aside className="hidden md:sticky md:top-20 md:block md:h-fit">
          <div className="flex flex-col gap-4 rounded-2xl border border-[hsl(var(--border)/0.6)] bg-card p-4 shadow-[0_4px_20px_-12px_rgba(0,0,0,0.15)]">
            <AdminCard />
            <NavList />
          </div>
        </aside>

        <main className="min-w-0 pb-24 md:pb-0">{children}</main>
      </div>

      {/* Mobile drawer */}
      <div className={cn('fixed inset-0 z-[60] md:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')}>
        <div
          onClick={() => setOpen(false)}
          className={cn('absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity', open ? 'opacity-100' : 'opacity-0')}
        />
        <aside
          className={cn(
            'absolute left-0 top-0 flex h-full w-[86%] max-w-[320px] flex-col gap-4 overflow-y-auto bg-card p-5 shadow-2xl transition-transform',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 font-serif text-xl tracking-tight">
              <ShieldCheck className="h-5 w-5 text-[hsl(var(--brand-6))]" /> Admin
            </p>
            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú"
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <AdminCard />
          <NavList onPick={() => setOpen(false)} />
        </aside>
      </div>
    </div>
  );
}
