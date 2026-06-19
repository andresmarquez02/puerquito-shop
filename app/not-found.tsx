import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ArrowRight, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-12">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-[hsl(var(--brand-3)/0.35)] blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[hsl(var(--brand-4)/0.25)] blur-3xl" />

      <div className="relative flex flex-col items-center gap-6 text-center">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl tracking-tight">
          <Logo size={32} />
          <span>
            <span className="text-primary">Puerqui</span>
            <span className="text-[hsl(var(--brand-6))]">to</span>
          </span>
        </Link>

        <div className="relative">
          <span className="block font-serif text-[10rem] leading-none tracking-tight text-primary md:text-[14rem]">404</span>
          <span className="absolute bottom-3 right-2 select-none font-serif text-5xl italic text-[hsl(var(--brand-6))] md:bottom-6 md:right-4 md:text-7xl">oink</span>
        </div>

        <div className="max-w-lg">
          <h1 className="font-serif text-3xl tracking-tight md:text-4xl">Página no encontrada</h1>
          <p className="mt-2 text-base text-muted-foreground">
            El enlace que seguiste puede estar roto, o el producto que buscas ya no está disponible.
            Prueba con una nueva búsqueda.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-95"
          >
            Ir al inicio <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card px-5 py-3 text-sm font-semibold text-foreground transition hover:border-secondary hover:text-primary"
          >
            <Search className="h-4 w-4" /> Buscar productos
          </Link>
        </div>
      </div>
    </div>
  );
}
