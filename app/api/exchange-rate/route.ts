import { NextResponse } from 'next/server';
import { getEffectiveRate } from '@/lib/exchange-rate';

export async function GET() {
  try {
    const r = await getEffectiveRate();
    return NextResponse.json(r);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
