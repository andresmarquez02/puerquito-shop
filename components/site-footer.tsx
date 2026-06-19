import { getSetting } from '@/lib/supabase/settings';

export async function SiteFooter() {
  const notice = (await getSetting('shipping_notice').catch(() => null)) ||
    'Los productos son enviados con cobro a destino por paqueterías nacionales.';
  return (
    <footer className="mt-16 hidden border-t bg-muted/30 md:block">
      <div className="container flex flex-col gap-2 py-8 text-sm text-muted-foreground md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} Puerquito Shop</p>
        <p className="text-xs">{notice}</p>
      </div>
    </footer>
  );
}
