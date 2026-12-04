import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// A captain checks their team with the reference code and the team leader's email. Limited per visitor.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();
  return recent.length > 15;
}

export async function POST(req: Request) {
  let body: { ref?: string; email?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ found: false }, { status: 400 }); }
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return NextResponse.json({ found: false, error: 'Too many checks. Please wait a few minutes.' }, { status: 429 });
  const ref = String(body.ref ?? '').trim().slice(0, 20), email = String(body.email ?? '').trim().slice(0, 200);
  if (!ref || !email) return NextResponse.json({ found: false, error: 'Enter your reference code and the team leader’s email.' }, { status: 400 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ found: true, team_name: 'Sample Squad', status: 'pending', players: 5, registered: new Date().toISOString() });
  const { data, error } = await createClient(url, key, { auth: { persistSession: false } }).rpc('team_status', { ref_in: ref, email_in: email });
  if (error) return NextResponse.json({ found: false, error: 'We could not check right now. Please try again.' }, { status: 500 });
  return NextResponse.json(data);
}
