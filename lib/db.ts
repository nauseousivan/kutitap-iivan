import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { seedEvents, seedHome, seedProgrammes, seedTalent, type EventItem, type HomeContent, type Programme, type Talent } from './data';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(url && key);

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  if (!hasSupabase) return null;
  if (!client) client = createClient(url!, key!, { auth: { persistSession: typeof window !== 'undefined' } });
  return client;
}

export type SiteData = { home: HomeContent; programmes: Programme[]; events: EventItem[]; talent: Talent[] };

/** Loads public content. Falls back to built-in content if Supabase is not set up or a table is empty. */
export async function loadSite(): Promise<SiteData> {
  const sb = supabase();
  const fallback: SiteData = { home: seedHome, programmes: seedProgrammes, events: seedEvents, talent: seedTalent };
  if (!sb) return fallback;
  try {
    const [h, p, e, t] = await Promise.all([
      sb.from('site_content').select('key,value'),
      sb.from('programmes').select('*').eq('visible', true).order('sort'),
      sb.from('events').select('*').eq('visible', true).order('sort'),
      sb.from('talent').select('*').eq('visible', true).order('sort'),
    ]);
    const home = { ...seedHome };
    (h.data ?? []).forEach((r: { key: string; value: string }) => { if (r.key in home) (home as Record<string, string>)[r.key] = r.value; });
    return {
      home,
      programmes: p.data?.length ? (p.data as Programme[]) : seedProgrammes,
      events: e.data?.length ? (e.data as EventItem[]) : seedEvents,
      talent: t.data?.length ? (t.data as Talent[]) : seedTalent,
    };
  } catch {
    return fallback;
  }
}
