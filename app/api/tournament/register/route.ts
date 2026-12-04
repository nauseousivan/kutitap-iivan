import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Team registration for Lakas ng Lima. All the real checks happen in the database (register_team);
// this route adds spam traps and a per-visitor limit in front of it.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();
  return recent.length > 6;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Bad request.' }, { status: 400 }); }
  if (String(body.website ?? '').trim() || Number(body.elapsed) < 8000) return NextResponse.json({ ok: true, ref: 'LNL-RECEIVED', status: 'pending' });
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ ok: true, ref: 'LNL-DEMO1', status: 'pending', demo: true });
  const p = { ...body }; delete p.website; delete p.elapsed;
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb.rpc('register_team', { p });
  if (error) return NextResponse.json({ ok: false, error: 'We could not save your registration. Please try again.' }, { status: 500 });
  const r = data as { ok: boolean; ref?: string; status?: string; error?: string };
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
