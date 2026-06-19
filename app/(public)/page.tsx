import Link from 'next/link';
import { SearchInput } from '@/components/search/search-input';
import {
  Package, CreditCard, Truck, ArrowRight, Sparkles,
  Search, ShoppingBag, PackageCheck, Heart,
  Headphones, Shirt, Home as HomeIcon, Gamepad2, Tv, Camera, UtensilsCrossed, Laptop,
} from 'lucide-react';

const categories: { label: string; q: string; icon: React.ComponentType<any>; tint: string }[] = [
  { label: 'Audio', q: 'audio headphones', icon: Headphones, tint: 'hsl(var(--brand-1)/0.15)' },
  { label: 'Moda', q: 'fashion', icon: Shirt, tint: 'hsl(var(--brand-4)/0.25)' },
  { label: 'Hogar', q: 'home decor', icon: HomeIcon, tint: 'hsl(var(--brand-2)/0.25)' },
  { label: 'Gaming', q: 'gaming', icon: Gamepad2, tint: 'hsl(var(--brand-3)/0.35)' },
  { label: 'TV & Video', q: 'smart tv', icon: Tv, tint: 'hsl(var(--brand-5)/0.3)' },
  { label: 'Cámaras', q: 'camera', icon: Camera, tint: 'hsl(var(--brand-2)/0.3)' },
  { label: 'Cocina', q: 'kitchen', icon: UtensilsCrossed, tint: 'hsl(var(--brand-4)/0.2)' },
  { label: 'Laptops', q: 'laptop', icon: Laptop, tint: 'hsl(var(--brand-3)/0.3)' },
];

const steps = [
  { n: '01', icon: Search, title: 'Busca', desc: 'Pega una URL de Amazon o escribe un keyword. Vemos millones de productos.' },
  { n: '02', icon: ShoppingBag, title: 'Agrega al carrito', desc: 'Precios en USD y Bs. con el tipo de cambio actualizado al momento.' },
  { n: '03', icon: CreditCard, title: 'Paga', desc: 'Pago móvil, transferencia o Stripe. Tú eliges.' },
  { n: '04', icon: PackageCheck, title: 'Recibe', desc: 'Coordinamos envío nacional con cobro a destino a donde tú prefieras.' },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-20 py-8">
      {/* HERO */}
      <section className="relative">
        <div className="pointer-events-none absolute -left-10 top-8 h-32 w-32 rounded-full bg-[hsl(var(--brand-3)/0.3)] blur-2xl" />
        <div className="pointer-events-none absolute right-10 top-24 h-40 w-40 rounded-full bg-[hsl(var(--brand-4)/0.25)] blur-3xl" />

        <div className="relative flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" />
            Amazon · envío a Venezuela
          </span>
          <h1 className="max-w-4xl font-serif text-5xl leading-[1.05] tracking-tight md:text-7xl">
            Todo lo que quieras,
            <br />
            <span className="italic text-primary">a tu puerta</span>
            <span className="text-[hsl(var(--brand-6))]">.</span>
          </h1>
          <p className="max-w-xl text-base text-muted-foreground md:text-lg">
            Busca millones de productos en Amazon. Precios en USD y Bs. con tipo de cambio
            actualizado. Pago móvil, transferencia y Stripe.
          </p>
          <div className="w-full max-w-2xl">
            <SearchInput />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="font-medium">Populares:</span>
            {['AirPods Pro', 'iPad Air', 'Nintendo Switch', 'Nike'].map((s) => (
              <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="text-primary transition hover:underline">
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES GRID */}
      <section className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Explora</p>
            <h2 className="font-serif text-3xl tracking-tight md:text-4xl">Categorías destacadas</h2>
          </div>
          <Link href="/search" className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline md:inline-flex">
            Ver todo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {categories.map(({ label, q, icon: Icon, tint }) => (
            <Link
              key={label}
              href={`/search?q=${encodeURIComponent(q)}`}
              className="group relative flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-[18px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-5 transition-all hover:-translate-y-1 hover:border-secondary hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)]"
            >
              <div
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full transition-transform duration-300 group-hover:scale-110"
                style={{ background: tint }}
              />
              <Icon className="relative z-[1] h-7 w-7 text-foreground/70 transition-colors group-hover:text-primary" strokeWidth={1.6} />
              <div className="relative z-[1]">
                <h3 className="font-serif text-xl tracking-tight">{label}</h3>
                <span className="mt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground transition group-hover:text-primary">
                  Explorar <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="flex flex-col gap-6 rounded-[24px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-8 md:p-12">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Cómo funciona</p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">Del click a tu puerta en 4 pasos</h2>
          <p className="mt-2 text-sm text-muted-foreground">Simple, transparente y adaptado a Venezuela.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {steps.map(({ n, icon: Icon, title, desc }, i) => (
            <div key={n} className="relative">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-serif text-2xl text-[hsl(var(--brand-6))]">{n}</span>
                  <span className="h-px flex-1 bg-[hsl(var(--border)/0.8)]" />
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--brand-2)/0.3)] text-primary">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h3 className="font-serif text-xl tracking-tight">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </div>
              {i < steps.length - 1 && (
                <ArrowRight className="absolute -right-2 top-0 hidden h-4 w-4 text-muted-foreground/40 md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* VALUE PROPS */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icon: Package, title: 'Catálogo infinito', desc: 'Millones de productos de Amazon disponibles para enviar a Venezuela.' },
          { icon: Heart, title: 'Guarda favoritos', desc: 'Crea tu lista de deseos y encuentra ofertas cuando tú quieras.' },
          { icon: Truck, title: 'Envío a destino', desc: 'Paqueterías nacionales con cobro a destino. Tú eliges dónde recibir.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="group relative overflow-hidden rounded-[20px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-7 transition-all hover:-translate-y-1 hover:border-secondary hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)]"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--brand-2)/0.3)] text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-xl tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
          </div>
        ))}
      </section>

      {/* SOCIAL PROOF / STATS */}
      <section className="grid gap-8 rounded-[24px] bg-[hsl(var(--brand-7))] p-10 md:grid-cols-4 md:p-14">
        {[
          { value: '∞', label: 'Productos disponibles', tone: 'text-primary' },
          { value: '< 24h', label: 'Cotización de envío', tone: 'text-[hsl(var(--brand-6))]' },
          { value: '4', label: 'Métodos de pago', tone: 'text-primary' },
          { value: 'USD + Bs.', label: 'Precios transparentes', tone: 'text-[hsl(var(--brand-6))]' },
        ].map((s) => (
          <div key={s.label} className="flex flex-col">
            <span className={`font-serif text-4xl tracking-tight md:text-5xl ${s.tone}`}>{s.value}</span>
            <span className="mt-2 text-sm text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-[24px] bg-[hsl(var(--brand-3)/0.4)] p-8 md:flex-row md:items-center md:p-10">
        <div>
          <h3 className="font-serif text-2xl tracking-tight md:text-3xl">¿Listo para empezar?</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">Haz tu primera búsqueda y descubre ofertas en vivo.</p>
        </div>
        <Link
          href="/search"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-95"
        >
          Ir al marketplace <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
