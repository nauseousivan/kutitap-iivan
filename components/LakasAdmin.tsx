'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/db';
import { downloadCsv, today, when } from '@/lib/csv';
import { eligibilityLabel, seedTournament, SLUG, type TeamRow, type Tournament } from '@/lib/tournament';

const statuses = ['pending', 'approved', 'waitlist', 'rejected'] as const;
const statusLabel = { pending: 'New', approved: 'Approved', waitlist: 'Waitlist', rejected: 'Rejected' };
const statusColor = { pending: '#FFC21A', approved: '#2BB673', waitlist: '#9AA0FF', rejected: '#FF8A8A' };

const demoTeams: TeamRow[] = [{
  id: 'demo', created_at: '2026-12-04T08:00:00Z', ref: 'LNL-DEMO1', tournament: SLUG, team_name: 'Sample Squad', captain_name: 'Sample Leader', captain_email: 'leader@example.com',
  captain_mobile: '09171234567', captain_messenger: '', team_note: '', status: 'pending', admin_note: '',
  players: Array.from({ length: 5 }, (_, i) => ({ role: 'player' as const, ign: `Player${i + 1}`, ml_id: `1234567${i}`, server_id: '2101', kumu: `kumu${i + 1}`, eligibility: 'mango3' as const })),
}];

export default function LakasAdmin() {
  const sb = supabase();
  const [t, setT] = useState<Tournament>(seedTournament);
  const [teams, setTeams] = useState<TeamRow[]>(sb ? [] : demoTeams);
  const [filter, setFilter] = useState<'all' | TeamRow['status']>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 2500); };

  const load = useCallback(async () => {
    if (!sb) return;
    const [a, b] = await Promise.all([sb.from('tournaments').select('*').eq('slug', SLUG).maybeSingle(), sb.from('tournament_teams').select('*').eq('tournament', SLUG).order('created_at')]);
    if (a.data) setT(a.data as Tournament);
    setTeams((b.data ?? []) as TeamRow[]);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!sb) { flash('Saved in demo mode (not stored).'); return; }
    const { error } = await sb.from('tournaments').update({ status: t.status, season: t.season, max_teams: Number(t.max_teams) || 16, dates_label: t.dates_label, deadline_label: t.deadline_label, format: t.format, updated_at: new Date().toISOString() }).eq('slug', SLUG);
    flash(error ? 'Could not save: ' + error.message : 'Saved. The public page updates within a minute.');
  }
  async function setStatus(team: TeamRow, status: TeamRow['status']) {
    setTeams((x) => x.map((y) => y.id === team.id ? { ...y, status } : y));
    if (sb) { const { error } = await sb.from('tournament_teams').update({ status }).eq('id', team.id); if (error) { flash('Could not update: ' + error.message); load(); } }
  }
  async function saveNote(team: TeamRow, admin_note: string) {
    if (sb) await sb.from('tournament_teams').update({ admin_note }).eq('id', team.id);
    setTeams((x) => x.map((y) => y.id === team.id ? { ...y, admin_note } : y)); flash('Note saved.');
  }
  async function remove(team: TeamRow) {
    if (!confirm(`Delete ${team.team_name} (${team.ref}) and its whole roster? This cannot be undone. To keep a record, use Reject instead.`)) return;
    if (sb) await sb.from('tournament_teams').delete().eq('id', team.id);
    setTeams((x) => x.filter((y) => y.id !== team.id));
  }
  function copyRoster(team: TeamRow) {
    const lines = [`${team.team_name} (${team.ref}) · Leader: ${team.captain_name}, ${team.captain_mobile}`, ...team.players.map((p, i) => `${p.role === 'sub' ? 'Sub' : i + 1}. ${p.ign} · ${p.ml_id} (${p.server_id}) · Kumu ${p.kumu}`)];
    navigator.clipboard?.writeText(lines.join('\n')).then(() => flash('Roster copied.'));
  }

  function exportCsv() {
    const rows: (string | number)[][] = [];
    list.forEach((tm) => tm.players.forEach((p, i) => rows.push([tm.ref, tm.team_name, statusLabel[tm.status], when(tm.created_at), tm.captain_name, tm.captain_email, tm.captain_mobile, tm.captain_messenger,
      p.role === 'sub' ? 'Substitute' : `Player ${i + 1}`, p.ign, p.ml_id, p.server_id, p.kumu, eligibilityLabel[p.eligibility], tm.team_note, tm.admin_note])));
    downloadCsv(`lakas-ng-lima-teams-${today()}.csv`, ['Reference', 'Team', 'Status', 'Registered', 'Team leader', 'Leader email', 'Leader mobile', 'Leader Messenger',
      'Slot', 'In-game name', 'ML User ID', 'Server ID', 'Kumu', 'Mango Level 3', 'Team note', 'Organiser note'], rows);
  }

  const counts = Object.fromEntries(statuses.map((s) => [s, teams.filter((x) => x.status === s).length])) as Record<TeamRow['status'], number>;
  const list = teams.filter((x) => filter === 'all' || x.status === filter);
  const set = (k: keyof Tournament) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setT({ ...t, [k]: e.target.value });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <form onSubmit={saveSettings} className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 20 }}>Tournament settings</strong>
          <a href="/lakas-ng-lima" target="_blank" rel="noreferrer" style={{ fontSize: 14, fontWeight: 600 }}>Open public page</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <label className="field">Registration<select className="input" value={t.status} onChange={set('status')}><option value="open">Open</option><option value="closed">Closed</option><option value="upcoming">Opening soon</option></select></label>
          <label className="field">Season<input className="input" value={t.season} onChange={set('season')} /></label>
          <label className="field">Team slots<input className="input" type="number" min={2} max={256} value={t.max_teams} onChange={set('max_teams')} /></label>
          <label className="field">Dates (as shown)<input className="input" value={t.dates_label} onChange={set('dates_label')} /></label>
          <label className="field">Register by<input className="input" value={t.deadline_label} onChange={set('deadline_label')} /></label>
          <label className="field">Format (optional)<input className="input" value={t.format} placeholder="e.g. Single elimination, best of 1" onChange={set('format')} /></label>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><button className="btn btn-dark" style={{ minHeight: 42 }}>Save settings</button>{msg && <span role="status" style={{ fontWeight: 600, fontSize: 14 }}>{msg}</span>}</div>
      </form>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => setFilter('all')} className={'btn ' + (filter === 'all' ? 'btn-dark' : 'btn-light')} style={{ minHeight: 40, fontSize: 14 }}>All ({teams.length})</button>
        {statuses.map((s) => <button key={s} onClick={() => setFilter(s)} className={'btn ' + (filter === s ? 'btn-dark' : 'btn-light')} style={{ minHeight: 40, fontSize: 14 }}>{statusLabel[s]} ({counts[s]})</button>)}
        <span style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600 }}>{counts.approved + counts.pending} of {t.max_teams} slots taken</span>
        <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14 }} onClick={exportCsv} disabled={!list.length}>Download spreadsheet</button>
        <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14 }} onClick={load}>Refresh</button>
      </div>

      {list.length === 0 && <div className="card" style={{ padding: 28, color: 'var(--muted)' }}>No teams here yet.</div>}
      {list.map((team) => {
        const isOpen = open === team.id;
        return (
          <motion.div layout key={team.id} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button onClick={() => setOpen(isOpen ? null : team.id)} aria-expanded={isOpen} style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left', color: '#000', flexWrap: 'wrap' }}>
              <span style={{ width: 12, height: 12, borderRadius: 4, background: statusColor[team.status], flexShrink: 0 }} />
              <strong style={{ fontSize: 19 }}>{team.team_name}</strong>
              <span style={{ fontSize: 13, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'var(--paper)' }}>{team.ref}</span>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{statusLabel[team.status]} · {team.players.length === 6 ? '5 + sub' : '5 players'} · {new Date(team.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              <span style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600 }}>{isOpen ? 'Hide' : 'View roster'}</span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontSize: 15, lineHeight: 1.6 }}>
                    <strong>Leader:</strong> {team.captain_name} · <a href={`mailto:${team.captain_email}`}>{team.captain_email}</a> · <a href={`tel:${team.captain_mobile}`}>{team.captain_mobile}</a>
                    {team.captain_messenger && <> · <a href={team.captain_messenger.startsWith('http') ? team.captain_messenger : `https://${team.captain_messenger}`} target="_blank" rel="noreferrer">Messenger</a></>}
                    {team.team_note && <><br /><strong>Team note:</strong> {team.team_note}</>}
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, minWidth: 560 }}>
                      <thead><tr style={{ textAlign: 'left' }}>{['', 'In-game name', 'ML ID (Server)', 'Kumu', 'Mango Level 3'].map((h) => <th key={h} style={{ padding: '6px 8px', borderBottom: '2px solid #000' }}>{h}</th>)}</tr></thead>
                      <tbody>{team.players.map((p, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(0,0,0,.1)' }}>
                          <td style={{ padding: '8px', fontWeight: 700 }}>{p.role === 'sub' ? 'Sub' : i + 1}</td><td style={{ padding: 8 }}>{p.ign}</td><td style={{ padding: 8, fontVariantNumeric: 'tabular-nums' }}>{p.ml_id} ({p.server_id})</td>
                          <td style={{ padding: 8 }}><a href={`https://kumu.live/${p.kumu}`} target="_blank" rel="noreferrer">{p.kumu}</a></td>
                          <td style={{ padding: 8, fontWeight: p.eligibility === 'mango3' ? 400 : 700 }}>{eligibilityLabel[p.eligibility]}{p.eligibility !== 'mango3' ? ' · check' : ''}</td>
                        </tr>))}</tbody>
                    </table>
                  </div>
                  <label className="field">Organiser note (only admins see this)<textarea className="input" defaultValue={team.admin_note} onBlur={(e) => e.target.value !== team.admin_note && saveNote(team, e.target.value)} style={{ minHeight: 70 }} /></label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {(['approved', 'waitlist', 'rejected', 'pending'] as const).filter((s) => s !== team.status).map((s) => (
                      <button key={s} className={'btn ' + (s === 'approved' ? 'btn-dark' : 'btn-light')} style={{ minHeight: 40, fontSize: 14 }} onClick={() => setStatus(team, s)}>
                        {s === 'approved' ? 'Approve' : s === 'waitlist' ? 'Move to waitlist' : s === 'rejected' ? 'Reject' : 'Mark as new'}</button>
                    ))}
                    <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14 }} onClick={() => copyRoster(team)}>Copy roster</button>
                    <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14, color: '#B0135F', marginLeft: 'auto' }} onClick={() => remove(team)}>Delete</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
