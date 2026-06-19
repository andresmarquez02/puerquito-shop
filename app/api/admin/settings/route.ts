import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { clearSettingsCache } from '@/lib/supabase/settings';
import { invalidatePricingCache } from '@/lib/pricing/final-price';

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'no-auth' }, { status: 401 });
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const values = (await req.json()) as Record<string, string>;
  const admin = createAdminClient();
  const rows = Object.entries(values).map(([key, value]) => ({ key, value: value === '' ? null : value }));
  const { error } = await admin.from('app_settings').upsert(rows, { onConflict: 'key' });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  clearSettingsCache();
  invalidatePricingCache();
  return NextResponse.json({ ok: true });
}
