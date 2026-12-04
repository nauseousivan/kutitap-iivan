import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Visitors never sign up: this endpoint takes a form, checks it, and saves it to the admin Inbox.
const KINDS = ['streamer', 'brand', 'hello', 'updates'] as const;
const DETAIL_KEYS = ['platform', 'category', 'channel', 'company', 'interest', 'role', 'programme'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort limit per visitor (each server instance keeps its own count).
// The database also refuses more than 3 messages from one email in 10 minutes.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

const clean = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Bad request.' }, { status: 400 }); }

  // Spam traps: a hidden field people never see, and forms sent faster than a person could type.
  if (clean(body.website, 200) || Number(body.elapsed) < 2500) return NextResponse.json({ ok: true });

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: 'Too many messages. Please try again in a few minutes.' }, { status: 429 });

  const kind = String(body.kind) as (typeof KINDS)[number];
  if (!KINDS.includes(kind)) return NextResponse.json({ ok: false, error: 'Choose what this is about.' }, { status: 400 });
  const email = clean(body.email, 320).toLowerCase();
  if (!EMAIL.test(email)) return NextResponse.json({ ok: false, error: 'Enter a valid email so we can reply.' }, { status: 400 });
  const name = clean(body.name, 200) || (kind === 'updates' ? 'Updates signup' : '');
  if (!name) return NextResponse.json({ ok: false, error: 'Add your name so we know who to reply to.' }, { status: 400 });
  const message = String(body.message ?? '').trim().slice(0, 5000);
  const details: Record<string, string> = {};
  const raw = (body.details && typeof body.details === 'object' ? body.details : {}) as Record<string, unknown>;
  for (const k of DETAIL_KEYS) { const v = clean(raw[k], 300); if (v) details[k] = v; }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ ok: true, demo: true });

  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await sb.from('messages').insert({ kind, name, email, message, details });
  if (error) {
    const limited = /too many/i.test(error.message);
    return NextResponse.json({ ok: false, error: limited ? 'You have sent a few already. Please wait a little before sending another.' : 'We could not save that. Please try again.' }, { status: limited ? 429 : 500 });
  }
  return NextResponse.json({ ok: true });
}
