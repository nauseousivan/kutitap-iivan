'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

type R = { found: boolean; team_name?: string; status?: 'pending' | 'approved' | 'waitlist' | 'rejected'; players?: number; registered?: string; error?: string };
const copy = {
  pending: { h: 'Registered, waiting for confirmation', t: 'The organisers are checking your team. They will message your team leader to confirm your slot.', bg: '#fff', fg: '#000' },
  approved: { h: 'You’re in!', t: 'Your team is confirmed for Lakas ng Lima. Watch for the schedule from the organisers.', bg: '#000', fg: '#FFC21A' },
  waitlist: { h: 'On the waitlist', t: 'All slots are taken for now. If one opens, the organisers will message your team leader.', bg: '#fff', fg: '#000' },
  rejected: { h: 'Not accepted this time', t: 'Your team was not accepted for this season. Message House of GTK on Facebook Messenger if you have questions.', bg: '#fff', fg: '#000' },
};

export default function StatusCheck({ initialRef = '' }: { initialRef?: string }) {
  const [ref, setRef] = useState(initialRef), [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false), [res, setRes] = useState<R | null>(null), [err, setErr] = useState('');
  async function check(e: React.FormEvent) {
    e.preventDefault();
    if (!ref.trim() || !email.includes('@')) return setErr('Enter your reference code and the team leader’s email.');
    setBusy(true); setErr(''); setRes(null);
    try {
      const r = await fetch('/api/tournament/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, email }) });
      const j = (await r.json()) as R; if (j.error) setErr(j.error); else setRes(j);
    } catch { setErr('We could not reach the server. Try again.'); } finally { setBusy(false); }
  }
  const c = res?.found && res.status ? copy[res.status] : null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <form onSubmit={check} noValidate className="card" style={{ padding: 'clamp(20px, 3vw, 30px)', boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
          <label className="field">Reference code<input className="input" placeholder="LNL-XXXXX" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} autoCapitalize="characters" /></label>
          <label className="field">Team leader’s email<input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        </div>
        {err && <p role="alert" style={{ margin: 0, padding: '12px 16px', borderRadius: 14, background: '#FFE4E4', color: '#9A0020', fontWeight: 700 }}>{err}</p>}
        <button className="btn btn-dark" style={{ alignSelf: 'flex-start' }} disabled={busy}>{busy ? 'Checking…' : 'Check status'}</button>
      </form>
      <AnimatePresence mode="wait">
        {res && (
          <motion.div key={String(res.status) + res.team_name} role="status" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ padding: 'clamp(22px, 3vw, 34px)', borderRadius: 28, background: c ? c.bg : '#fff', color: c ? c.fg : '#000', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {c ? <>
              <span style={{ fontWeight: 700 }}>{res.team_name} · {res.players === 6 ? '5 players + sub' : `${res.players} players`}</span>
              <strong className="display" style={{ fontSize: 'clamp(40px, 5vw, 68px)' }}>{c.h}</strong>
              <p className="lead" style={{ color: 'inherit', opacity: .85 }}>{c.t}</p>
            </> : <>
              <strong style={{ fontSize: 24 }}>We couldn’t find that team.</strong>
              <p className="lead">Check the code from your confirmation screen and use the same email the team leader registered with. Still stuck? <Link href="/lakas-ng-lima#help">Ask the organisers</Link>.</p>
            </>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
