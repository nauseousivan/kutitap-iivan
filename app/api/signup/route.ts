import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Open stage and volunteer sign-ups. The database (submit_signup) does the real checks.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();
  return recent.length > 6;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Bad request.' }, { status: 400 }); }
  if (String(body.website ?? '').trim() || Number(body.elapsed) < 4000) return NextResponse.json({ ok: true, ref: 'RECEIVED' });
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ ok: true, ref: 'DEMO-1', demo: true });
  const p = { ...body }; delete p.website; delete p.elapsed;
  const { data, error } = await createClient(url, key, { auth: { persistSession: false } }).rpc('submit_signup', { p });
  if (error) return NextResponse.json({ ok: false, error: 'We could not save your sign-up. Please try again.' }, { status: 500 });
  const r = data as { ok: boolean };
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
