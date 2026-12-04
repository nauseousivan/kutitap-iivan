'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { Star } from './Nav';

const ACTS = ['Singing', 'Dance', 'Spoken poetry', 'Drag', 'Stand-up comedy', 'Music (instrument)', 'Something else'];
export const ROLES: { name: string; text: string }[] = [
  { name: 'Admin support', text: 'Paperwork, scheduling and event coordination.' },
  { name: 'Social media', text: 'Create and share content across our platforms.' },
  { name: 'Entertainment support', text: 'Backstage performer coordination and stage schedules.' },
  { name: 'Tech & Wi-Fi', text: 'Set up and manage the Wi-Fi and fix issues.' },
  { name: 'Logistics', text: 'Supplies, deliveries and keeping things running.' },
  { name: 'Something else', text: 'Tell us how you would like to help.' },
];
const DAYS = ['Saturday', 'Sunday', 'Monday'];

export default function SignupForm({ programme, form, open }: { programme: string; form: 'open_stage' | 'volunteer'; open: boolean }) {
  const stage = form === 'open_stage';
  const [v, setV] = useState({ name: '', email: '', mobile: '', stage_name: '', act: '', description: '', sample_link: '', note: '' });
  const [roles, setRoles] = useState<string[]>([]), [days, setDays] = useState<string[]>([]), [age, setAge] = useState(false);
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [ref, setRef] = useState('');
  const started = useRef(Date.now()), trap = useRef<HTMLInputElement>(null);
  const toggle = (list: string[], set: (x: string[]) => void, x: string) => set(list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  if (!open) return <div className="card" style={{ padding: 24, boxShadow: 'none' }}><strong style={{ fontSize: 20 }}>Sign-ups are closed right now.</strong><p className="lead" style={{ marginTop: 6 }}>Follow Kutitap to hear when they open for the next Palooza.</p></div>;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (v.name.trim().length < 2) return setErr('Add your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) return setErr('Add a valid email.');
    const dg = v.mobile.replace(/\D/g, ''); if (dg.length < 10 || dg.length > 13) return setErr('Add a valid mobile number, e.g. 0917 123 4567.');
    if (stage && !v.act) return setErr('Choose what you will perform.');
    if (stage && v.description.trim().length < 10) return setErr('Tell us a little about your act (at least a sentence).');
    if (stage && !age) return setErr('Please confirm you are 18 or older, or have a parent or guardian’s permission.');
    if (!stage && !roles.length) return setErr('Pick at least one way you would like to help.');
    setErr(''); setBusy(true);
    const details = stage ? { stage_name: v.stage_name, act: v.act, description: v.description, sample_link: v.sample_link } : { roles, days, note: v.note };
    try {
      const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ programme, form, name: v.name, email: v.email, mobile: v.mobile, details, agree_age: age, website: trap.current?.value, elapsed: Date.now() - started.current }) });
      const j = await r.json(); if (!j.ok) return setErr(j.error || 'Something went wrong. Please try again.');
      setRef(j.ref);
    } catch { setErr('We could not reach the server. Check your connection and try again.'); } finally { setBusy(false); }
  }

  return (
    <AnimatePresence mode="wait">
      {ref ? (
        <motion.div key="done" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 28, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <motion.span initial={{ rotate: -120, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}><Star size={44} /></motion.span>
          <h3 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>{stage ? 'You’re on the list!' : 'Thank you for helping!'}</h3>
          <p className="lead">{stage ? 'Our arts team will look at your act and message you about a slot.' : 'Our team will message you about roles and the volunteer briefing.'} Your reference is <strong>{ref}</strong>.</p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={send} noValidate className="card" style={{ padding: 'clamp(20px, 3vw, 30px)', boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 16, position: 'relative' }}>
          <label aria-hidden="true" style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }}>Leave this empty<input ref={trap} tabIndex={-1} autoComplete="off" /></label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
            <label className="field">Full name<input className="input" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></label>
            <label className="field">Email<input className="input" type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></label>
            <label className="field">Mobile number<input className="input" type="tel" autoComplete="tel" placeholder="0917 123 4567" value={v.mobile} onChange={(e) => setV({ ...v, mobile: e.target.value })} /></label>
            {stage && <label className="field">Stage name (optional)<input className="input" maxLength={60} value={v.stage_name} onChange={(e) => setV({ ...v, stage_name: e.target.value })} /></label>}
          </div>
          {stage ? <>
            <fieldset style={{ border: 0, margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <legend style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>What will you perform?</legend>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ACTS.map((a) => <label key={a} style={{ cursor: 'pointer' }}><input type="radio" name={`act-${programme}`} value={a} checked={v.act === a} onChange={() => setV({ ...v, act: a })} className="chip-radio" style={{ position: "absolute", opacity: 0 }} />
                  <span style={{ display: 'inline-block', padding: '10px 16px', borderRadius: 999, fontWeight: 700, fontSize: 15, background: v.act === a ? '#000' : 'rgba(0,0,0,.06)', color: v.act === a ? 'var(--sun)' : '#000' }}>{a}</span></label>)}
              </div>
            </fieldset>
            <label className="field">Tell us about your act<textarea className="input" maxLength={600} placeholder="What you will do, how long it takes, anything you need on stage." value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></label>
            <label className="field">Link to a video or post of you performing (optional)<input className="input" placeholder="https://" value={v.sample_link} onChange={(e) => setV({ ...v, sample_link: e.target.value })} /></label>
            <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 16, lineHeight: 1.5 }}><input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} style={{ width: 22, height: 22, marginTop: 1, flexShrink: 0 }} /><span>I’m 18 or older, or I have a parent or guardian’s permission.</span></label>
          </> : <>
            <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
              <legend style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>How would you like to help? Pick any.</legend>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 10 }}>
                {ROLES.map((r) => { const on = roles.includes(r.name); return (
                  <label key={r.name} style={{ cursor: 'pointer', padding: 14, borderRadius: 16, background: on ? '#000' : 'rgba(0,0,0,.05)', color: on ? '#fff' : '#000', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <input type="checkbox" checked={on} onChange={() => toggle(roles, setRoles, r.name)} style={{ width: 20, height: 20, marginTop: 2, accentColor: '#FFC21A', flexShrink: 0 }} />
                    <span><strong style={{ display: 'block', color: on ? 'var(--sun)' : '#000' }}>{r.name}</strong><span style={{ fontSize: 14, opacity: .8 }}>{r.text}</span></span>
                  </label>); })}
              </div>
            </fieldset>
            <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
              <legend style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Which days are you free? (optional)</legend>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {DAYS.map((d) => <label key={d} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '10px 16px', borderRadius: 999, background: days.includes(d) ? '#000' : 'rgba(0,0,0,.06)', color: days.includes(d) ? 'var(--sun)' : '#000', fontWeight: 700, cursor: 'pointer' }}>
                  <input type="checkbox" checked={days.includes(d)} onChange={() => toggle(days, setDays, d)} style={{ accentColor: '#FFC21A' }} />{d}</label>)}
              </div>
            </fieldset>
            <label className="field">Anything else we should know? (optional)<textarea className="input" maxLength={600} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></label>
          </>}
          {err && <p role="alert" style={{ margin: 0, padding: '12px 16px', borderRadius: 14, background: '#FFE4E4', color: '#9A0020', fontWeight: 700 }}>{err}</p>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Only the Kutitap team sees this. <Link href="/privacy">How we use your details</Link></span>
            <button className="btn btn-dark" disabled={busy}>{busy ? 'Sending…' : stage ? 'Sign up to perform' : 'Sign up to volunteer'}</button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
