'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Search, Loader2 } from 'lucide-react';

export function SearchInput({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(defaultValue || params.get('q') || '');
  const [focused, setFocused] = useState(false);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    const p = new URLSearchParams();
    p.set('q', v);
    start(() => router.push(`/search?${p.toString()}`));
  }

  return (
    <form
      onSubmit={submit}
      className={
        'flex w-full max-w-2xl items-center gap-2 rounded-xl border-[1.5px] bg-card px-4 py-1 shadow-sm transition-all ' +
        (focused ? 'border-secondary ring-4 ring-secondary/20' : 'border-border/60')
      }
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
      ) : (
        <Search className="h-4 w-4 text-muted-foreground" />
      )}
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Busca productos o pega una URL de Amazon…"
        className="h-11 flex-1 border-none bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
        disabled={pending}
      />
      <button
        type="submit"
        disabled={pending}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-60"
      >
        {pending ? 'Buscando…' : 'Buscar'}
      </button>
    </form>
  );
}
