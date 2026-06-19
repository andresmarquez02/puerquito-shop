import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list: { name: string; value: string; options: any }[]) =>
          list.forEach((c) => res.cookies.set(c.name, c.value, c.options)),
      },
    },
  );
  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = req.nextUrl;

  const protectedPrefixes = ['/dashboard', '/admin', '/checkout'];
  const needsAuth = protectedPrefixes.some((p) => pathname.startsWith(p));
  if (needsAuth && !user) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirect_to', pathname);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith('/admin') && user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') {
      const url = req.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  if (user && (pathname.startsWith('/dashboard') || pathname.startsWith('/checkout'))) {
    const { data: profile } = await supabase
      .from('profiles').select('phone').eq('id', user.id).single();
    if (!profile?.phone || profile.phone.trim() === '') {
      const url = req.nextUrl.clone();
      url.pathname = '/complete-profile';
      url.searchParams.set('redirect_to', pathname);
      return NextResponse.redirect(url);
    }
  }
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/webhooks|.*\\..*).*)'],
};
