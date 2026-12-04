'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { Star } from '@/components/Nav';

type P = { ign: string; ml_id: string; server_id: string; kumu: string; eligibility: '' | 'mango3' | 'invited' | 'special' };
const empty = (): P => ({ ign: '', ml_id: '', server_id: '', kumu: '', eligibility: '' });
const steps = ['Team and leader', 'Players', 'Check and send'];

export default function RegisterForm({ maxTeams }: { maxTeams: number }) {
  const [step, setStep] = useState(0);
  const [team, setTeam] = useState({ team_name: '', captain_name: '', captain_email: '', captain_mobile: '', captain_messenger: '', team_note: '' });
  const [players, setPlayers] = useState<P[]>(() => Array.from({ length: 5 }, empty));
  const [sub, setSub] = useState(false);
  const [agree, setAgree] = useState({ rules: false, age: false });
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ ref: string; status: string } | null>(null);
  const started = useRef(Date.now()), trap = useRef<HTMLInputElement>(null);
  const roster = sub ? [...players, ...(players.length === 5 ? [empty()] : [])].slice(0, 6) : players.slice(0, 5);

  function setP(i: number, k: keyof P, v: string) {
    setPlayers((ps) => { const n = [...ps]; while (n.length <= i) n.push(empty()); n[i] = { ...n[i], [k]: v }; return n; });
  }
  // People often paste "123456789 (2101)" straight from the game. Split it for them.
  function mlPaste(i: number, v: string) {
    const m = v.match(/(\d{5,12})\s*\(?\s*(\d{3,6})\s*\)?/);
    if (m) { setP(i, 'ml_id', m[1]); setP(i, 'server_id', m[2]); } else setP(i, 'ml_id', v.replace(/\D/g, ''));
  }

  function check(s: number): string {
    if (s === 0) {
      if (team.team_name.trim().length < 2) return 'Add a team name (at least 2 characters).';
      if (team.captain_name.trim().length < 2) return 'Add the team leader’s full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(team.captain_email.trim())) return 'Add a valid email for the team leader.';
      const d = team.captain_mobile.replace(/\D/g, ''); if (d.length < 10 || d.length > 13) return 'Add a valid mobile number, e.g. 0917 123 4567.';
    }
    if (s === 1) {
      const ids = new Set<string>();
      for (let i = 0; i < roster.length; i++) {
        const p = roster[i], who = i === 5 ? 'Substitute' : `Player ${i + 1}`;
        if (!p.ign.trim()) return `${who}: add their in-game name.`;
        if (!/^\d{5,12}$/.test(p.ml_id)) return `${who}: the ML User ID should be 5 to 12 digits.`;
        if (!/^\d{3,6}$/.test(p.server_id)) return `${who}: the Server ID should be 3 to 6 digits.`;
        if (!p.kumu.trim()) return `${who}: add their Kumu username.`;
        if (!p.eligibility) return `${who}: choose their Mango Level 3 status.`;
        if (ids.has(p.ml_id)) return `${who} has the same ML User ID as another player.`; ids.add(p.ml_id);
      }
    }
    if (s === 2) {
      if (!agree.rules) return 'Please confirm the whole team has read and accepts the rules.';
      if (!agree.age) return 'Please confirm every player is 18 or older, or has a parent or guardian’s permission.';
    }
    return '';
  }
  function next() { const e = check(step); setErr(e); if (!e) { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); } }

  async function send() {
    for (const s of [0, 1, 2]) { const e = check(s); if (e) { setErr(e); setStep(s); return; } }
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/tournament/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        tournament: 'lakas-ng-lima', ...team, players: roster, agree_rules: agree.rules, agree_age: agree.age, website: trap.current?.value, elapsed: Date.now() - started.current }) });
      const j = await r.json();
      if (!j.ok) { setErr(j.error || 'Something went wrong. Please try again.'); return; }
      setDone({ ref: j.ref, status: j.status }); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch { setErr('We could not reach the server. Check your connection and try again.'); }
    finally { setBusy(false); }
  }

  if (done) return (
    <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 'clamp(24px, 4vw, 44px)', display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'none' }}>
      <motion.span initial={{ rotate: -120, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}><Star size={56} /></motion.span>
      <h2 className="display" style={{ fontSize: 'clamp(44px, 6vw, 80px)' }}>{done.status === 'waitlist' ? 'You’re on the waitlist.' : 'Team registered!'}</h2>
      <p className="lead">{done.status === 'waitlist'
        ? `All ${maxTeams} slots are taken for now, so ${team.team_name} is on the waitlist. If a slot opens, the organisers will message your team leader.`
        : `${team.team_name} is in. The organisers will check your team and message ${team.captain_name} to confirm your slot.`}</p>
      <div style={{ padding: '18px 22px', borderRadius: 20, background: '#000', color: 'var(--sun)', alignSelf: 'flex-start' }}>
        <span style={{ display: 'block', fontSize: 14, color: '#fff', fontWeight: 600 }}>Your reference</span>
        <strong style={{ fontSize: 40, fontWeight: 800, letterSpacing: '0.04em' }}>{done.ref}</strong>
      </div>
      <p style={{ margin: 0, color: 'var(--muted)' }}>Screenshot this and share it with your team. Quote it if you message House of GTK.</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link href={`/lakas-ng-lima/status?ref=${done.ref}`} className="btn btn-dark">Check status any time</Link>
        <Link href="/lakas-ng-lima" className="btn btn-outline">Back to Lakas ng Lima</Link>
      </div>
    </motion.div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <ol aria-label="Registration steps" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px 8px 8px', borderRadius: 999, fontWeight: 700, fontSize: 15,
            background: i === step ? '#000' : i < step ? '#fff' : 'transparent', color: i === step ? '#fff' : '#000', boxShadow: i > step ? 'inset 0 0 0 2px rgba(0,0,0,.25)' : 'none' }}>
            <span style={{ width: 26, height: 26, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === step ? 'var(--sun)' : i < step ? '#000' : 'transparent', color: i === step ? '#000' : i < step ? 'var(--sun)' : '#000', fontSize: 13 }}>{i < step ? '✓' : i + 1}</span>{s}
          </li>
        ))}
      </ol>

      <label aria-hidden="true" style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }}>Leave this empty<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: .22 }} className="card"
          style={{ padding: 'clamp(20px, 3vw, 34px)', display: 'flex', flexDirection: 'column', gap: 18, boxShadow: 'none' }}>
          {step === 0 && <>
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Your team</h2>
            <label className="field">Team name<input className="input" value={team.team_name} maxLength={40} onChange={(e) => setTeam({ ...team, team_name: e.target.value })} /></label>
            <h3 style={{ margin: '8px 0 0', fontSize: 20, fontWeight: 800 }}>Team leader</h3>
            <p style={{ margin: 0, color: 'var(--muted)' }}>We contact the team leader about your slot, the schedule and prizes. Prize money goes to the team leader’s account.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 14 }}>
              <label className="field">Full name<input className="input" autoComplete="name" value={team.captain_name} onChange={(e) => setTeam({ ...team, captain_name: e.target.value })} /></label>
              <label className="field">Email<input className="input" type="email" autoComplete="email" value={team.captain_email} onChange={(e) => setTeam({ ...team, captain_email: e.target.value })} /></label>
              <label className="field">Mobile number<input className="input" type="tel" autoComplete="tel" placeholder="0917 123 4567" value={team.captain_mobile} onChange={(e) => setTeam({ ...team, captain_mobile: e.target.value })} /></label>
              <label className="field">Messenger link (optional)<input className="input" placeholder="m.me/yourname" value={team.captain_messenger} onChange={(e) => setTeam({ ...team, captain_messenger: e.target.value })} /></label>
            </div>
          </>}

          {step === 1 && <>
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Players</h2>
            <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.5 }}>In Mobile Legends, tap your profile picture. The numbers under your name are your <strong style={{ color: '#000' }}>User ID</strong> and, in brackets, your <strong style={{ color: '#000' }}>Server ID</strong>. You can paste both into the User ID box, like “123456789 (2101)”.</p>
            {roster.map((p, i) => (
              <fieldset key={i} style={{ border: 0, margin: 0, padding: 18, borderRadius: 20, background: i === 5 ? '#FFF6DC' : 'rgba(0,0,0,.04)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <legend style={{ float: 'left', padding: 0, fontWeight: 800, fontSize: 18, display: 'flex', gap: 10, alignItems: 'center', width: '100%' }}>
                  {i === 5 ? 'Substitute' : `Player ${i + 1}`}{i === 0 && <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>(can be the team leader)</span>}
                  {i === 5 && <button type="button" onClick={() => setSub(false)} style={{ marginLeft: 'auto', background: 'none', border: 0, textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}>Remove</button>}
                </legend>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 12 }}>
                  <label className="field">In-game name<input className="input" value={p.ign} maxLength={30} onChange={(e) => setP(i, 'ign', e.target.value)} /></label>
                  <label className="field">ML User ID<input className="input" inputMode="numeric" value={p.ml_id} onChange={(e) => mlPaste(i, e.target.value)} /></label>
                  <label className="field">Server ID<input className="input" inputMode="numeric" value={p.server_id} maxLength={6} onChange={(e) => setP(i, 'server_id', e.target.value.replace(/\D/g, ''))} /></label>
                  <label className="field">Kumu username<input className="input" value={p.kumu} maxLength={40} onChange={(e) => setP(i, 'kumu', e.target.value)} /></label>
                  <label className="field" style={{ gridColumn: '1 / -1' }}>Mango Level 3 status
                    <select className="input" value={p.eligibility} onChange={(e) => setP(i, 'eligibility', e.target.value)}>
                      <option value="">Choose one</option><option value="mango3">Mango Level 3 or higher</option>
                      <option value="invited">Invited by the organisers (IO)</option><option value="special">Approved for special circumstances (SC)</option>
                    </select>
                  </label>
                </div>
              </fieldset>
            ))}
            {!sub && <button type="button" className="btn btn-light" style={{ alignSelf: 'flex-start' }} onClick={() => setSub(true)}>Add a substitute (optional)</button>}
          </>}

          {step === 2 && <>
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Check and send</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
              <div style={{ padding: 18, borderRadius: 18, background: 'rgba(0,0,0,.04)' }}>
                <strong style={{ fontSize: 22, fontWeight: 800 }}>{team.team_name}</strong>
                <p style={{ margin: '6px 0 0', lineHeight: 1.6 }}>Leader: {team.captain_name}<br />{team.captain_email} · {team.captain_mobile}{team.captain_messenger && <><br />{team.captain_messenger}</>}</p>
                <button type="button" onClick={() => setStep(0)} style={{ marginTop: 8, background: 'none', border: 0, padding: 0, textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}>Edit team</button>
              </div>
              <div style={{ padding: 18, borderRadius: 18, background: 'rgba(0,0,0,.04)' }}>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {roster.map((p, i) => <li key={i}><strong>{p.ign}</strong> <span style={{ color: 'var(--muted)' }}>{p.ml_id} ({p.server_id}){i === 5 ? ' · sub' : ''}</span></li>)}
                </ul>
                <button type="button" onClick={() => setStep(1)} style={{ marginTop: 8, background: 'none', border: 0, padding: 0, textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}>Edit players</button>
              </div>
            </div>
            <label className="field">Anything the organisers should know? (optional)<textarea className="input" maxLength={500} value={team.team_note} onChange={(e) => setTeam({ ...team, team_note: e.target.value })} /></label>
            <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 16, lineHeight: 1.5 }}><input type="checkbox" checked={agree.rules} onChange={(e) => setAgree({ ...agree, rules: e.target.checked })} style={{ width: 22, height: 22, marginTop: 1, flexShrink: 0 }} /><span>Our whole team has read the <Link href="/lakas-ng-lima#rules" target="_blank">rules</Link>, will follow them, and accepts that the organisers have the final say.</span></label>
            <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 16, lineHeight: 1.5 }}><input type="checkbox" checked={agree.age} onChange={(e) => setAgree({ ...agree, age: e.target.checked })} style={{ width: 22, height: 22, marginTop: 1, flexShrink: 0 }} /><span>Every player is 18 or older, or has a parent or guardian’s permission to join.</span></label>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>Only the Kutitap and House of GTK organisers see these details. Only team names are shown publicly. <Link href="/privacy" target="_blank">How we use your details</Link></p>
          </>}

          {err && <p role="alert" style={{ margin: 0, padding: '12px 16px', borderRadius: 14, background: '#FFE4E4', color: '#9A0020', fontWeight: 700 }}>{err}</p>}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            {step > 0 ? <button type="button" className="btn btn-outline" onClick={() => { setErr(''); setStep(step - 1); }}>Back</button> : <span />}
            {step < 2 ? <button type="button" className="btn btn-dark" onClick={next}>Next</button>
              : <button type="button" className="btn btn-dark" onClick={send} disabled={busy}>{busy ? 'Registering…' : 'Register team'}</button>}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
