import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const redirectTo = url.searchParams.get('redirect_to') ?? '/dashboard';

  if (!code) return NextResponse.redirect(new URL(redirectTo, req.url));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL('/login?error=oauth', req.url));

  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: check } = await supabase.rpc('check_profile_complete', { p_user_id: user.id });
    if (check && (check as any).complete === false) {
      const next = new URL('/complete-profile', req.url);
      next.searchParams.set('redirect_to', redirectTo);
      return NextResponse.redirect(next);
    }
  }

  return NextResponse.redirect(new URL(redirectTo, req.url));
}
