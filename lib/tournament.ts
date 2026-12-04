import { supabase } from './db';

export type Tournament = { slug: string; name: string; season: string; status: 'open' | 'closed' | 'upcoming'; max_teams: number; dates_label: string; deadline_label: string; format: string };
export type Fame = { id: string; season: string; place: string; team_name: string; players: string };
export type Player = { role: 'player' | 'sub'; ign: string; ml_id: string; server_id: string; kumu: string; eligibility: 'mango3' | 'invited' | 'special' };
export type TeamRow = { id: string; created_at: string; ref: string; tournament: string; team_name: string; captain_name: string; captain_email: string; captain_mobile: string;
  captain_messenger: string; players: Player[]; team_note: string; status: 'pending' | 'approved' | 'waitlist' | 'rejected'; admin_note: string };

export const SLUG = 'lakas-ng-lima';
export const seedTournament: Tournament = { slug: SLUG, name: 'Lakas ng Lima', season: 'Next season', status: 'open', max_teams: 16, dates_label: 'To be announced', deadline_label: 'Until slots are full', format: '' };
export const eligibilityLabel = { mango3: 'Mango Level 3 or higher', invited: 'Invited by the organisers (IO)', special: 'Approved special circumstances (SC)' };

export async function loadTournament(): Promise<{ t: Tournament; fame: Fame[]; teams: string[]; live: boolean }> {
  const sb = supabase();
  if (!sb) return { t: seedTournament, fame: [], teams: [], live: false };
  try {
    const [t, f, a] = await Promise.all([
      sb.from('tournaments').select('*').eq('slug', SLUG).maybeSingle(),
      sb.from('hall_of_fame').select('*').eq('tournament', SLUG).order('sort'),
      sb.rpc('approved_teams', { slug_in: SLUG }),
    ]);
    return { t: (t.data as Tournament) ?? seedTournament, fame: (f.data as Fame[]) ?? [], teams: ((a.data as { team_name: string }[]) ?? []).map((r) => r.team_name), live: true };
  } catch {
    return { t: seedTournament, fame: [], teams: [], live: false };
  }
}
