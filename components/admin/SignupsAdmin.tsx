'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/db';
import { downloadCsv, today, when } from '@/lib/csv';

type Signup = { id: string; created_at: string; ref: string; programme: string; form: 'open_stage' | 'volunteer'; name: string; email: string; mobile: string;
  details: { stage_name?: string; act?: string; description?: string; sample_link?: string; roles?: string[]; days?: string[]; note?: string }; status: 'new' | 'accepted' | 'declined'; admin_note: string };

const demo: Signup[] = [
  { id: 'd1', created_at: '2026-12-04T08:00:00Z', ref: 'STG-DEMO1', programme: 'palooza', form: 'open_stage', name: 'Sample Performer', email: 'performer@example.com', mobile: '09171234567', details: { stage_name: 'Sam', act: 'Singing', description: 'Two OPM songs with guitar, about 8 minutes.', sample_link: '' }, status: 'new', admin_note: '' },
  { id: 'd2', created_at: '2026-12-04T09:00:00Z', ref: 'VOL-DEMO1', programme: 'palooza', form: 'volunteer', name: 'Sample Volunteer', email: 'volunteer@example.com', mobile: '09181234567', details: { roles: ['Logistics', 'Tech & Wi-Fi'], days: ['Saturday', 'Sunday'], note: '' }, status: 'new', admin_note: '' },
];
const statusLabel = { new: 'New', accepted: 'Accepted', declined: 'Declined' };

export default function SignupsAdmin() {
  const sb = supabase();
  const [rows, setRows] = useState<Signup[]>(sb ? [] : demo);
  const [form, setForm] = useState<'all' | Signup['form']>('all');
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(async () => { if (!sb) return; const { data } = await sb.from('signups').select('*').order('created_at', { ascending: false }); setRows((data ?? []) as Signup[]); }, [sb]);
  useEffect(() => { load(); }, [load]);
  const list = rows.filter((r) => form === 'all' || r.form === form);

  async function setStatus(r: Signup, status: Signup['status']) {
    setRows((x) => x.map((y) => y.id === r.id ? { ...y, status } : y));
    if (sb) await sb.from('signups').update({ status }).eq('id', r.id);
  }
  async function note(r: Signup, admin_note: string) { if (sb) await sb.from('signups').update({ admin_note }).eq('id', r.id); setRows((x) => x.map((y) => y.id === r.id ? { ...y, admin_note } : y)); }
  async function del(r: Signup) { if (!confirm(`Delete ${r.name}'s sign-up (${r.ref})? This cannot be undone.`)) return; if (sb) await sb.from('signups').delete().eq('id', r.id); setRows((x) => x.filter((y) => y.id !== r.id)); }
  function exportCsv() {
    downloadCsv(`palooza-signups-${today()}.csv`,
      ['Reference', 'Signed up', 'Form', 'Status', 'Name', 'Email', 'Mobile', 'Stage name', 'Act', 'About the act', 'Sample link', 'Volunteer roles', 'Days free', 'Their note', 'Organiser note'],
      list.map((r) => [r.ref, when(r.created_at), r.form === 'open_stage' ? 'Open stage' : 'Volunteer', statusLabel[r.status], r.name, r.email, r.mobile, r.details.stage_name, r.details.act,
        r.details.description, r.details.sample_link, (r.details.roles ?? []).join('; '), (r.details.days ?? []).join('; '), r.details.note, r.admin_note]));
  }

  const count = (f: Signup['form']) => rows.filter((r) => r.form === f).length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {([['all', `All (${rows.length})`], ['open_stage', `Open stage (${count('open_stage')})`], ['volunteer', `Volunteers (${count('volunteer')})`]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setForm(k)} className={'btn ' + (form === k ? 'btn-dark' : 'btn-light')} style={{ minHeight: 40, fontSize: 14 }}>{l}</button>
        ))}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14 }} onClick={exportCsv} disabled={!list.length}>Download spreadsheet</button>
          <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14 }} onClick={load}>Refresh</button>
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>To open or close a form, go to Programme pages → Weekend Palooza → the sign-up section → “Accepting sign-ups”.</p>
      {list.length === 0 && <div className="card" style={{ padding: 28, color: 'var(--muted)' }}>No sign-ups yet.</div>}
      {list.map((r) => {
        const isOpen = open === r.id;
        return (
          <motion.div layout key={r.id} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, opacity: r.status === 'declined' ? .6 : 1 }}>
            <button onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen} style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left', color: '#000', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: r.form === 'open_stage' ? 'var(--sun)' : '#E3E6FF' }}>{r.form === 'open_stage' ? 'Open stage' : 'Volunteer'}</span>
              <strong style={{ fontSize: 18 }}>{r.details.stage_name ? `${r.details.stage_name} (${r.name})` : r.name}</strong>
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>{r.form === 'open_stage' ? r.details.act : (r.details.roles ?? []).join(', ')} · {statusLabel[r.status]} · {when(r.created_at)}</span>
              <span style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600 }}>{isOpen ? 'Hide' : 'Details'}</span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 15, lineHeight: 1.6 }}>
                  <div><a href={`mailto:${r.email}`}>{r.email}</a> · <a href={`tel:${r.mobile}`}>{r.mobile}</a> · {r.ref}</div>
                  {r.form === 'open_stage' ? <div>{r.details.description}{r.details.sample_link && <><br /><a href={r.details.sample_link.startsWith('http') ? r.details.sample_link : `https://${r.details.sample_link}`} target="_blank" rel="noreferrer">Watch their sample</a></>}</div>
                    : <div>Days free: {(r.details.days ?? []).join(', ') || 'Not given'}{r.details.note && <><br />Note: {r.details.note}</>}</div>}
                  <label className="field">Organiser note (only admins see this)<textarea className="input" defaultValue={r.admin_note} onBlur={(e) => e.target.value !== r.admin_note && note(r, e.target.value)} style={{ minHeight: 60 }} /></label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {(['accepted', 'declined', 'new'] as const).filter((s) => s !== r.status).map((s) => (
                      <button key={s} className={'btn ' + (s === 'accepted' ? 'btn-dark' : 'btn-light')} style={{ minHeight: 40, fontSize: 14 }} onClick={() => setStatus(r, s)}>{s === 'accepted' ? 'Accept' : s === 'declined' ? 'Decline' : 'Mark as new'}</button>
                    ))}
                    <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14, color: '#B0135F', marginLeft: 'auto' }} onClick={() => del(r)}>Delete</button>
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
