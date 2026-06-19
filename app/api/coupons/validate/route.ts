import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const { code, subtotal_usd } = await req.json();
  if (!code) return NextResponse.json({ ok: false, error: 'Código requerido' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Debes iniciar sesión para aplicar un cupón' });

  const { data, error } = await supabase.rpc('validate_coupon', {
    p_code: String(code).trim(),
    p_user_id: user.id,
    p_order_subtotal_usd: Number(subtotal_usd ?? 0),
  });

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const result = data as { valid: boolean; error?: string } & Record<string, any>;
  if (!result?.valid) return NextResponse.json({ ok: false, error: result?.error ?? 'Cupón inválido' });

  return NextResponse.json({
    ok: true,
    coupon: {
      id: result.coupon_id,
      code: result.code,
      discount_type: result.discount_type,
      discount_value: result.discount_value,
      discount_usd: result.discount_usd,
      description: result.description,
    },
  });
}
