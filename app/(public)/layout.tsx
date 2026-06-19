import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="container flex-1 py-8 pb-24 md:pb-8">{children}</main>
      <SiteFooter />
    </>
  );
}
