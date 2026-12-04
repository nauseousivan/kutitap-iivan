'use client';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { hasSupabase, supabase } from '@/lib/db';
import { seedEvents, seedHome, seedProgrammes, seedTalent, type Message } from '@/lib/data';
import { Logo } from '@/components/Nav';
import LakasAdmin from '@/components/LakasAdmin';
import ImageField from '@/components/admin/ImageField';
import PageEditor from '@/components/admin/PageEditor';
import { downloadCsv, today, when } from '@/lib/csv';
import SignupsAdmin from '@/components/admin/SignupsAdmin';

type Row = Record<string, unknown> & { id: string };
type Field = { key: string; label: string; type?: 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'image' | 'color'; options?: string[] };


const TABLES: Record<string, { label: string; fields: Field[]; seed: Row[]; title: string }> = {
  events: { label: 'Events', title: 'title', seed: seedEvents as unknown as Row[], fields: [
    { key: 'title', label: 'Title' }, { key: 'date_label', label: 'Date (as shown)' }, { key: 'location', label: 'Location' },
    { key: 'status', label: 'Status', type: 'select', options: ['upcoming', 'past'] }, { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'image_url', label: 'Image', type: 'image' }, { key: 'link_url', label: 'Link (optional), e.g. /lakas-ng-lima' }, { key: 'link_label', label: 'Link button text' }, { key: 'sort', label: 'Order', type: 'number' }, { key: 'visible', label: 'Show on site', type: 'bool' } ] },
  programmes: { label: 'Programmes', title: 'name', seed: seedProgrammes as unknown as Row[], fields: [
    { key: 'name', label: 'Name' }, { key: 'slug', label: 'Short id (no spaces)' }, { key: 'kind', label: 'Type' }, { key: 'tagline', label: 'Tagline' },
    { key: 'description', label: 'Description', type: 'textarea' }, { key: 'color', label: 'Colour', type: 'color' }, { key: 'image_url', label: 'Image', type: 'image' },
    { key: 'link_url', label: 'Link URL' }, { key: 'link_label', label: 'Link button text' }, { key: 'sort', label: 'Order', type: 'number' }, { key: 'visible', label: 'Show on site', type: 'bool' } ] },
  talent: { label: 'Talent', title: 'name', seed: seedTalent as unknown as Row[], fields: [
    { key: 'name', label: 'Name' }, { key: 'handle', label: 'Kumu handle' }, { key: 'platform', label: 'Platform' }, { key: 'category', label: 'Category' },
    { key: 'bio', label: 'Short bio', type: 'textarea' }, { key: 'image_url', label: 'Photo', type: 'image' }, { key: 'live', label: 'Show as live', type: 'bool' },
    { key: 'sort', label: 'Order', type: 'number' }, { key: 'visible', label: 'Show on site', type: 'bool' } ] },
  hall_of_fame: { label: 'Hall of Fame entry', title: 'team_name', seed: [], fields: [
    { key: 'team_name', label: 'Team name' }, { key: 'season', label: 'Season' }, { key: 'place', label: 'Place', type: 'select', options: ['Champion', '2nd place', '3rd place', '4th place', 'MVP'] },
    { key: 'players', label: 'Players (optional)', type: 'textarea' }, { key: 'sort', label: 'Order', type: 'number' }, { key: 'visible', label: 'Show on site', type: 'bool' } ] },
};
const HOME_FIELDS: Field[] = [
  { key: 'hero_eyebrow', label: 'Hero label' }, { key: 'hero_title', label: 'Hero headline' }, { key: 'hero_text', label: 'Hero text', type: 'textarea' },
  { key: 'who_title', label: 'Who we are: label' }, { key: 'who_text', label: 'Who we are: text', type: 'textarea' }, { key: 'mission_text', label: 'Mission', type: 'textarea' },
  { key: 'next_title', label: "What's next: label" }, { key: 'next_text', label: "What's next: text", type: 'textarea' },
];

export default function Admin() {
  const sb = supabase();
  const [user, setUser] = useState<string | null>(hasSupabase ? null : 'demo');
  const [checking, setChecking] = useState(hasSupabase);
  const [tab, setTab] = useState<'inbox' | 'lnl' | 'signups' | 'pages' | 'events' | 'programmes' | 'talent' | 'home'>('inbox');
  const [hasPassword, setHasPassword] = useState(true);
  const [pwOpen, setPwOpen] = useState(false);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!sb) return;
    const read = (u: { email?: string; user_metadata?: Record<string, unknown> } | undefined) => { setUser(u?.email ?? null); setHasPassword(!!u?.user_metadata?.has_password); };
    sb.auth.getSession().then(({ data }) => { read(data.session?.user); setChecking(false); });
    const { data: sub } = sb.auth.onAuthStateChange((e, s) => { read(s?.user); if (e === 'PASSWORD_RECOVERY') { setRecovering(true); setPwOpen(true); } });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  if (checking) return <Shell><p className="lead">Loading…</p></Shell>;
  if (!user) return <Login />;

  return (
    <Shell user={user} onSignOut={sb ? () => sb.auth.signOut() : undefined} onPassword={sb ? () => setPwOpen((v) => !v) : undefined}>
      {sb && (!hasPassword || pwOpen) && <PasswordPanel first={!hasPassword} recovering={recovering} onDone={() => { setHasPassword(true); setPwOpen(false); setRecovering(false); }} />}
      {!hasSupabase && <div style={{ padding: '14px 18px', borderRadius: 16, background: '#FFF4D1', fontSize: 15, lineHeight: 1.5 }}><strong>Demo mode.</strong> Supabase isn&apos;t connected yet, so changes here are not saved after you refresh. Add the Supabase keys in Vercel to make the admin live.</div>}
      <div role="tablist" aria-label="Admin sections" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: 'rgba(18,18,40,.07)', alignSelf: 'flex-start', flexWrap: 'wrap' }}>
        {([['inbox', 'Inbox'], ['lnl', 'Lakas ng Lima'], ['signups', 'Palooza sign-ups'], ['pages', 'Programme pages'], ['events', 'Events'], ['programmes', 'Programmes'], ['talent', 'Talent'], ['home', 'Homepage text']] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} style={{ position: 'relative', border: 0, background: 'transparent', padding: '10px 18px', borderRadius: 999, cursor: 'pointer', fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>
            {tab === k && <motion.span layoutId="admintab" style={{ position: 'absolute', inset: 0, borderRadius: 999, background: '#fff', boxShadow: 'var(--shadow)' }} />}
            <span style={{ position: 'relative' }}>{l}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .18 }}>
          {tab === 'inbox' && <Inbox />}
          {tab === 'home' && <HomeEditor />}
          {tab === 'pages' && <PageEditor />}
          {tab === 'signups' && <SignupsAdmin />}
          {tab === 'lnl' && <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}><LakasAdmin /><div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}><strong style={{ fontSize: 20 }}>Hall of Fame</strong><TableEditor table="hall_of_fame" /></div></div>}
          {(tab === 'events' || tab === 'programmes' || tab === 'talent') && <TableEditor table={tab} />}
        </motion.div>
      </AnimatePresence>
    </Shell>
  );
}

function Shell({ children, user, onSignOut, onPassword }: { children: React.ReactNode; user?: string; onSignOut?: () => void; onPassword?: () => void }) {
  return (
    <main style={{ minHeight: '100vh', padding: '24px 0 80px', background: 'var(--paper)' }}>
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Link href="/" style={{ textDecoration: 'none' }}><Logo /></Link><span style={{ fontSize: 14, color: 'var(--muted)' }}>Admin</span></span>
          {user && <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}><span style={{ color: 'var(--muted)' }}>{user === 'demo' ? 'Demo' : user}</span>{onPassword && <button className="btn btn-light" style={{ minHeight: 40 }} onClick={onPassword}>Password</button>}{onSignOut && <button className="btn btn-light" style={{ minHeight: 40 }} onClick={onSignOut}>Sign out</button>}</span>}
        </header>
        {children}
      </div>
    </main>
  );
}

function Login() {
  const [mode, setMode] = useState<'password' | 'forgot'>('password');
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [sentTo, setSentTo] = useState('');
  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '').trim(), password = String(fd.get('password') || '');
    if (!email.includes('@') || !password) { setErr('Enter your email and password.'); return; }
    setBusy(true); setErr('');
    const { error } = await supabase()!.auth.signInWithPassword({ email, password });
    setBusy(false);
    // Signing in with a password proves one is set, so don't ask to set one again.
    if (!error) { await supabase()!.auth.updateUser({ data: { has_password: true } }); return; }
    if (error) setErr('That email and password don’t match.');
  }
  async function sendReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const email = String(new FormData(e.currentTarget).get('email') || '').trim();
    if (!email.includes('@')) { setErr('Enter your email.'); return; }
    setBusy(true); setErr('');
    const { error } = await supabase()!.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/admin' });
    setBusy(false);
    if (error && /rate|seconds/i.test(error.message)) { setErr('Please wait a minute before asking again.'); return; }
    setSentTo(email); // same answer for every email, so nobody can check who is an admin
  }
  return (
    <Shell>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ width: 'min(440px, 100%)', margin: '8vh auto 0', padding: 32, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em' }}>{mode === 'password' ? 'Sign in' : 'Reset your password'}</h1>
        {mode === 'password' ? (
          <form onSubmit={signIn} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>For the Kutitap team.</p>
            <label className="field">Email<input className="input" name="email" type="email" autoComplete="username" /></label>
            <label className="field">Password<input className="input" name="password" type="password" autoComplete="current-password" /></label>
            {err && <p role="alert" style={{ margin: 0, color: '#C2002F', fontWeight: 600, fontSize: 14 }}>{err}</p>}
            <button className="btn btn-dark" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
            <button type="button" onClick={() => { setMode('forgot'); setErr(''); }} style={{ background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', fontWeight: 600, fontSize: 14, textDecoration: 'underline', color: '#000' }}>Forgot password?</button>
          </form>
        ) : !sentTo ? (
          <form onSubmit={sendReset} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>Enter the admin email. We will send a link to choose a new password.</p>
            <label className="field">Email<input className="input" name="email" type="email" autoComplete="email" /></label>
            {err && <p role="alert" style={{ margin: 0, color: '#C2002F', fontWeight: 600, fontSize: 14 }}>{err}</p>}
            <button className="btn btn-dark" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
            <button type="button" className="btn btn-light" onClick={() => { setMode('password'); setErr(''); }}>Back to password sign-in</button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>If <strong>{sentTo}</strong> is a Kutitap admin, a reset link is on its way. Open it on this device to choose a new password. It works once and expires in an hour.</p>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>Nothing yet? Check your spam folder, or wait a minute and try again.</p>
            <button type="button" className="btn btn-light" style={{ alignSelf: 'flex-start' }} onClick={() => { setSentTo(''); setMode('password'); }}>Back to sign in</button>
          </div>
        )}
      </motion.div>
    </Shell>
  );
}

function PasswordPanel({ first, recovering, onDone }: { first: boolean; recovering?: boolean; onDone: () => void }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [ok, setOk] = useState(false);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const fd = new FormData(e.currentTarget);
    const a = String(fd.get('pw') || ''), b = String(fd.get('pw2') || '');
    if (a.length < 10) { setErr('Use at least 10 characters.'); return; }
    if (a !== b) { setErr('The two passwords don’t match.'); return; }
    setBusy(true); setErr('');
    const { error } = await supabase()!.auth.updateUser({ password: a, data: { has_password: true } });
    setBusy(false);
    if (error) { setErr(/same|different/i.test(error.message) ? 'Pick a password you haven’t used here before.' : 'Couldn’t save that password. Try a longer one.'); return; }
    setOk(true); setTimeout(onDone, 1400);
  }
  return (
    <motion.form onSubmit={save} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} noValidate
      style={{ padding: 22, borderRadius: 20, background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <strong style={{ fontSize: 20 }}>{recovering ? 'Choose a new password' : first ? 'Set a password so you can sign in normally next time' : 'Change your password'}</strong>
      {ok ? <p role="status" style={{ margin: 0, color: 'var(--sun)', fontWeight: 700 }}>Saved. Next time, sign in at /admin with your email and this password.</p> : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <label className="field">New password<input className="input" name="pw" type="password" autoComplete="new-password" /></label>
            <label className="field">Type it again<input className="input" name="pw2" type="password" autoComplete="new-password" /></label>
          </div>
          {err && <p role="alert" style={{ margin: 0, color: 'var(--sun)', fontWeight: 700, fontSize: 14 }}>{err}</p>}
          <button className="btn btn-sun" style={{ alignSelf: 'flex-start' }} disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
        </>
      )}
    </motion.form>
  );
}

const demoMessages: Message[] = [
  { id: 'm1', created_at: '2026-12-03T10:00:00Z', kind: 'streamer', name: 'Sample applicant', email: 'sample@example.com', details: { platform: 'Kumu', category: 'Gaming' }, message: 'Example message so you can see how the inbox looks.', status: 'new' },
];

function Inbox() {
  const sb = supabase();
  const [rows, setRows] = useState<Message[]>(sb ? [] : demoMessages);
  const [filter, setFilter] = useState<'all' | Message['kind']>('all');
  const load = useCallback(async () => { if (!sb) return; const { data } = await sb.from('messages').select('*').order('created_at', { ascending: false }); setRows((data ?? []) as Message[]); }, [sb]);
  useEffect(() => { load(); }, [load]);
  async function mark(m: Message, status: 'new' | 'read') { setRows((r) => r.map((x) => x.id === m.id ? { ...x, status } : x)); if (sb) await sb.from('messages').update({ status }).eq('id', m.id); }
  async function del(m: Message) { if (!confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return; setRows((r) => r.filter((x) => x.id !== m.id)); if (sb) await sb.from('messages').delete().eq('id', m.id); }
  const list = rows.filter((r) => filter === 'all' || r.kind === filter);
  const label = { streamer: 'Streamer', brand: 'Brand', hello: 'Hello', updates: 'Updates list' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(['all', 'streamer', 'brand', 'hello', 'updates'] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={'btn ' + (filter === f ? 'btn-dark' : 'btn-light')} style={{ minHeight: 40, fontSize: 14 }}>{f === 'all' ? `All (${rows.length})` : label[f]}</button>)}
        <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14 }} onClick={load}>Refresh</button>
        <button className="btn btn-light" style={{ minHeight: 40, fontSize: 14, marginLeft: 'auto' }} disabled={!list.length} onClick={() => downloadCsv(`kutitap-inbox-${today()}.csv`,
          ['Received', 'Type', 'Status', 'Name', 'Email', 'Message', 'Platform', 'What they stream', 'Channel', 'Company', 'Interested in', 'Role', 'Programme'],
          list.map((m) => [when(m.created_at), label[m.kind], m.status === 'new' ? 'New' : 'Read', m.name, m.email, m.message, m.details?.platform, m.details?.category, m.details?.channel, m.details?.company, m.details?.interest, m.details?.role, m.details?.programme]))}>Download spreadsheet</button>
      </div>
      {list.length === 0 && <div className="card" style={{ padding: 28, color: 'var(--muted)' }}>No messages yet. New applications and enquiries from the site will appear here.</div>}
      {list.map((m) => (
        <motion.article layout key={m.id} className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10, borderLeft: m.status === 'new' ? '0' : undefined, opacity: m.status === 'read' ? .75 : 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              {m.status === 'new' && <span style={{ width: 9, height: 9, borderRadius: 9, background: 'var(--iris)' }} aria-label="New" />}
              <strong style={{ fontSize: 17, fontWeight: 600 }}>{m.name}</strong>
              <span style={{ fontSize: 13, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: 'var(--bg)' }}>{label[m.kind]}</span>
            </span>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{new Date(m.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </div>
          <a href={`mailto:${m.email}`} style={{ fontSize: 15 }}>{m.email}</a>
          {Object.keys(m.details || {}).length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{Object.entries(m.details).map(([k, v]) => <span key={k} style={{ fontSize: 13, padding: '5px 10px', borderRadius: 10, background: 'var(--bg)' }}>{k}: {v}</span>)}</div>}
          {m.message && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{m.message}</p>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-light" style={{ minHeight: 38, fontSize: 14 }} onClick={() => mark(m, m.status === 'new' ? 'read' : 'new')}>{m.status === 'new' ? 'Mark as read' : 'Mark as new'}</button>
            <button className="btn btn-light" style={{ minHeight: 38, fontSize: 14, color: '#B0135F' }} onClick={() => del(m)}>Delete</button>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

function FieldInput({ f, value, onChange }: { f: Field; value: unknown; onChange: (v: unknown) => void }) {
  if (f.type === 'textarea') return <label className="field" style={{ gridColumn: '1 / -1' }}>{f.label}<textarea className="input" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} /></label>;
  if (f.type === 'bool') return <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 15, fontWeight: 600 }}><input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} style={{ width: 20, height: 20 }} />{f.label}</label>;
  if (f.type === 'number') return <label className="field">{f.label}<input className="input" type="number" value={Number(value ?? 0)} onChange={(e) => onChange(Number(e.target.value))} /></label>;
  if (f.type === 'select') return <label className="field">{f.label}<select className="input" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select></label>;
  if (f.type === 'color') return <label className="field">{f.label}<input className="input" type="color" value={String(value ?? '#5050F0')} onChange={(e) => onChange(e.target.value)} style={{ padding: 4 }} /></label>;
  if (f.type === 'image') return <ImageField label={f.label} value={String(value ?? '')} onChange={onChange} />;
  return <label className="field">{f.label}<input className="input" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} /></label>;
}

function TableEditor({ table }: { table: 'events' | 'programmes' | 'talent' | 'hall_of_fame' }) {
  const sb = supabase(); const cfg = TABLES[table];
  const [rows, setRows] = useState<Row[]>(sb ? [] : cfg.seed);
  const [edit, setEdit] = useState<Row | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { if (!sb) return; const { data } = await sb.from(table).select('*').order('sort'); setRows((data ?? []) as Row[]); }, [sb, table]);
  useEffect(() => { load(); }, [load]);
  function blank(): Row { const r: Row = { id: '' }; cfg.fields.forEach((f) => { r[f.key] = f.type === 'bool' ? true : f.type === 'number' ? rows.length + 1 : f.type === 'select' ? f.options![0] : ''; }); return r; }
  async function save() {
    if (!edit) return; const { id, ...rest } = edit;
    if (sb) {
      const res = id ? await sb.from(table).update(rest).eq('id', id) : await sb.from(table).insert(rest);
      if (res.error) { setMsg('Could not save: ' + res.error.message); return; }
      await load();
    } else {
      setRows((r) => id ? r.map((x) => x.id === id ? edit : x) : [...r, { ...edit, id: 'local-' + Date.now() }]);
    }
    setEdit(null); setMsg('Saved.'); setTimeout(() => setMsg(''), 2000);
  }
  async function del(r: Row) { if (!confirm(`Delete "${String(r[cfg.title])}"? This cannot be undone.`)) return; if (sb) { await sb.from(table).delete().eq('id', r.id); await load(); } else setRows((x) => x.filter((y) => y.id !== r.id)); }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button className="btn btn-dark" style={{ minHeight: 42 }} onClick={() => setEdit(blank())}>Add {cfg.label.toLowerCase().replace(/s$/, '')}</button>
        {msg && <span role="status" style={{ fontSize: 14, fontWeight: 600 }}>{msg}</span>}
      </div>
      {rows.length === 0 && <div className="card" style={{ padding: 28, color: 'var(--muted)' }}>Nothing here yet. The site is showing its built-in content until you add some.</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 14 }}>
        {rows.map((r) => (
          <motion.div layout key={r.id} className="card" style={{ padding: 14, display: 'flex', gap: 14, alignItems: 'center', opacity: r.visible === false ? .55 : 1 }}>
            {r.image_url ? <img src={String(r.image_url)} alt="" style={{ width: 64, height: 64, borderRadius: 16, objectFit: 'cover', flexShrink: 0 }} /> : null}
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <strong style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String(r[cfg.title])}</strong>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{r.visible === false ? 'Hidden' : 'Shown'}{r.status ? ` · ${r.status}` : ''}</span>
            </span>
            <button className="btn btn-light" style={{ minHeight: 38, fontSize: 14 }} onClick={() => setEdit({ ...r })}>Edit</button>
            <button className="btn btn-light" aria-label={`Delete ${String(r[cfg.title])}`} style={{ minHeight: 38, fontSize: 14, color: '#B0135F' }} onClick={() => del(r)}>Delete</button>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {edit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEdit(null)} style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(18,18,40,.45)', display: 'flex', justifyContent: 'flex-end' }}>
            <motion.div role="dialog" aria-modal="true" aria-label="Edit" onClick={(e) => e.stopPropagation()} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}
              style={{ width: 'min(560px, 100%)', height: '100%', overflowY: 'auto', background: 'var(--bg)', padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>{edit.id ? 'Edit' : 'Add'} {cfg.label.toLowerCase().replace(/s$/, '')}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
                {cfg.fields.map((f) => <FieldInput key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit({ ...edit, [f.key]: v })} />)}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}><button className="btn btn-dark" onClick={save}>Save</button><button className="btn btn-light" onClick={() => setEdit(null)}>Cancel</button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HomeEditor() {
  const sb = supabase();
  const [vals, setVals] = useState<Record<string, string>>({ ...seedHome });
  const [msg, setMsg] = useState('');
  useEffect(() => { if (!sb) return; sb.from('site_content').select('key,value').then(({ data }) => { const v: Record<string, string> = { ...seedHome }; (data ?? []).forEach((r: { key: string; value: string }) => { v[r.key] = r.value; }); setVals(v); }); }, [sb]);
  async function save() {
    if (sb) { const { error } = await sb.from('site_content').upsert(Object.entries(vals).map(([key, value]) => ({ key, value }))); if (error) { setMsg('Could not save: ' + error.message); return; } }
    setMsg(sb ? 'Saved. The site updates within a minute.' : 'Saved in demo mode (not stored).'); setTimeout(() => setMsg(''), 3000);
  }
  return (
    <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
        {HOME_FIELDS.map((f) => <FieldInput key={f.key} f={f} value={vals[f.key]} onChange={(v) => setVals({ ...vals, [f.key]: String(v) })} />)}
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><button className="btn btn-dark" onClick={save}>Save changes</button>{msg && <span role="status" style={{ fontSize: 14, fontWeight: 600 }}>{msg}</span>}</div>
    </div>
  );
}
