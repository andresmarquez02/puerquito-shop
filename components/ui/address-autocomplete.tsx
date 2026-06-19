'use client';
import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';

type Parts = { address: string; city: string; state: string };

type Feature = {
  properties: {
    name?: string; street?: string; housenumber?: string;
    city?: string; town?: string; village?: string; county?: string;
    state?: string; country?: string; postcode?: string;
  };
  geometry: { coordinates: [number, number] };
};

function format(f: Feature): Parts {
  const p = f.properties;
  const street = [p.street, p.housenumber].filter(Boolean).join(' ');
  const address = [p.name && p.name !== p.street ? p.name : '', street]
    .filter(Boolean).join(', ') || p.name || '';
  const city = p.city || p.town || p.village || p.county || '';
  const state = p.state || '';
  return { address, city, state };
}

export function AddressAutocomplete({
  value,
  onChange,
  placeholder = 'Empieza a escribir tu dirección…',
}: {
  value: Parts;
  onChange: (p: Parts) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState(value.address);
  const [results, setResults] = useState<Feature[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const skipFetch = useRef(false);

  useEffect(() => {
    if (skipFetch.current) { skipFetch.current = false; return; }
    const q = query.trim();
    if (q.length < 3) { setResults([]); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6`;
        const res = await fetch(url, { signal: ctrl.signal });
        const data = await res.json();
        setResults(Array.isArray(data?.features) ? data.features : []);
        setOpen(true);
      } catch (e: any) {
        if (e.name !== 'AbortError') setResults([]);
      } finally { setLoading(false); }
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function pick(f: Feature) {
    const parts = format(f);
    skipFetch.current = true;
    setQuery(parts.address);
    setOpen(false);
    onChange(parts);
  }

  return (
    <div ref={boxRef} className="relative grid gap-1">
      <Input
        value={query}
        placeholder={placeholder}
        onChange={(e) => { setQuery(e.target.value); onChange({ ...value, address: e.target.value }); }}
        onFocus={() => results.length && setOpen(true)}
        autoComplete="off"
      />
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-auto rounded-md border bg-popover shadow-md">
          {results.map((f, i) => {
            const p = f.properties;
            const line1 = [p.name, p.street, p.housenumber].filter(Boolean).join(' ');
            const line2 = [p.city || p.town || p.village, p.state, p.country].filter(Boolean).join(', ');
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => pick(f)}
                  className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span>{line1 || line2}</span>
                  {line1 && <span className="text-xs text-muted-foreground">{line2}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {loading && <p className="text-xs text-muted-foreground">Buscando…</p>}
      {(value.city || value.state) && !open && (
        <p className="text-xs text-muted-foreground">
          {[value.city, value.state].filter(Boolean).join(', ')}
        </p>
      )}
    </div>
  );
}
