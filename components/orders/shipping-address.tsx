import { MapPin, Phone, User, StickyNote } from 'lucide-react';

type Address = {
  full_name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  notes?: string;
};

export function ShippingAddressCard({ address }: { address: Address | null | undefined }) {
  if (!address) return null;
  const line2 = [address.city, address.state].filter(Boolean).join(', ');

  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      {address.full_name && (
        <Row icon={<User className="h-4 w-4" />} label="Destinatario" value={address.full_name} />
      )}
      {address.phone && (
        <Row icon={<Phone className="h-4 w-4" />} label="Teléfono" value={address.phone} />
      )}
      {(address.address || line2) && (
        <div className="sm:col-span-2">
          <Row
            icon={<MapPin className="h-4 w-4" />}
            label="Dirección"
            value={
              <span className="flex flex-col leading-relaxed">
                {address.address && <span>{address.address}</span>}
                {line2 && <span className="text-muted-foreground">{line2}</span>}
              </span>
            }
          />
        </div>
      )}
      {address.notes && (
        <div className="sm:col-span-2">
          <Row icon={<StickyNote className="h-4 w-4" />} label="Notas" value={address.notes} />
        </div>
      )}
    </dl>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-[12px] border-[1.5px] border-[hsl(var(--border)/0.6)] bg-card p-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--brand-2)/0.35)] text-primary">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-foreground">{value}</dd>
      </div>
    </div>
  );
}
