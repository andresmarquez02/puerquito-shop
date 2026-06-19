import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DM_Sans, DM_Serif_Display } from 'next/font/google';
import './globals.css';
import { TopProgressBar } from '@/components/top-progress-bar';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { ThemeProvider, themeInitScript } from '@/components/theme-provider';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Puerquito Shop — Compra en Amazon desde Venezuela',
  description: 'Busca productos en Amazon. Precios en USD y Bs. con entrega a Venezuela.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${dmSans.variable} ${dmSerif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-background font-sans antialiased">
        <ThemeProvider>
          <Suspense fallback={null}><TopProgressBar /></Suspense>
          {children}
          <MobileBottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
