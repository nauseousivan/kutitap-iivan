'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Star } from './Nav';

type Kind = 'streamer' | 'brand' | 'hello' | 'updates';
const tabs: { k: Kind; label: string }[] = [
  { k: 'streamer', label: 'I stream' }, { k: 'brand', label: "I'm a brand" }, { k: 'hello', label: 'Say hello' }, { k: 'updates', label: 'Just keep me updated' },
];

export async function sendMessage(payload: Record<string, unknown>) {
  const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const j = await r.json().catch(() => ({}));
  return r.ok && j.ok ? null : (j.error || 'Something went wrong sending that. Please try again.');
}

/** Hidden from people; bots tend to fill it in. */
export function Trap() {
  return <label aria-hidden="true" style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }}>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>;
}

export default function ContactForm({ initial = 'streamer' as Kind, compact = false }: { initial?: Kind; compact?: boolean }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');

  const shown = useRef(0);
  useEffect(() => { shown.current = Date.now(); }, [kind]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '').trim(), email = String(fd.get('email') || '').trim(), message = String(fd.get('message') || '').trim();
    if (kind !== 'updates' && !name) { setErr('Add your name so we know who to reply to.'); return; }
    if (!email.includes('@')) { setErr('Enter a valid email so we can reply.'); return; }
    if (kind === 'streamer' && !fd.get('consent')) { setErr('Please confirm you are 18 or older, or have a parent or guardian’s permission.'); return; }
    setErr(''); setState('sending');
    const details: Record<string, string> = {};
    ['platform', 'category', 'channel', 'company', 'interest', 'role'].forEach((k) => { const v = fd.get(k); if (v) details[k] = String(v); });
    const problem = await sendMessage({ kind, name, email, message, details, website: fd.get('website'), elapsed: Date.now() - shown.current });
    if (problem) { setState('error'); setErr(problem); return; }
    setState('sent');
  }

  return (
    <div className="card" style={{ color: '#000', padding: compact ? 24 : 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div role="tablist" aria-label="I am" style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(0,0,0,.07)', alignSelf: 'flex-start', flexWrap: 'wrap' }}>
        {tabs.map((t) => (
          <button key={t.k} role="tab" aria-selected={kind === t.k} onClick={() => { setKind(t.k); setState('idle'); setErr(''); }}
            style={{ position: 'relative', border: 0, background: 'transparent', padding: '10px 18px', borderRadius: 999, cursor: 'pointer', fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>
            {kind === t.k && <motion.span layoutId={'formseg' + (compact ? 'c' : '')} transition={{ type: 'spring', stiffness: 400, damping: 32 }} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'var(--sun)' }} />}
            <span style={{ position: 'relative' }}>{t.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {state === 'sent' ? (
          <motion.div key="done" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '20px 0' }}>
            <motion.span initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}><Star size={48} color="#000" /></motion.span>
            <h3 style={{ margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>{kind === 'updates' ? 'You are on the list!' : 'Sent. Thank you!'}</h3>
            <p className="lead" style={{ fontSize: 17 }}>{kind === 'streamer' ? 'Our talent team will watch a few of your streams and reply by email.' : kind === 'brand' ? 'Our partnerships team will reply with ideas and streamer suggestions.' : kind === 'updates' ? 'You are on the list. We will email you when applications and programmes open.' : 'We will get back to you soon.'}</p>
            <button className="btn btn-light" style={{ alignSelf: 'flex-start' }} onClick={() => setState('idle')}>Send another</button>
          </motion.div>
        ) : (
          <motion.form key={kind} onSubmit={submit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .2 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
              {kind !== 'updates' && <label className="field">Your name<input className="input" name="name" autoComplete="name" /></label>}
              <label className="field">Email<input className="input" name="email" type="email" autoComplete="email" /></label>
              {kind === 'updates' && <label className="field">I am a…<select className="input" name="role"><option>Streamer or content creator</option><option>Brand or partner</option><option>Parent or guardian</option><option>Something else</option></select></label>}
              {kind === 'streamer' && <>
                <label className="field">Where you stream<select className="input" name="platform"><option>Kumu</option><option>TikTok Live</option><option>Facebook Live</option><option>YouTube</option><option>Other</option></select></label>
                <label className="field">What you stream<select className="input" name="category"><option>Gaming</option><option>Music and performance</option><option>Talk and variety</option><option>Other</option></select></label>
                <label className="field" style={{ gridColumn: '1 / -1' }}>Link to your channel<input className="input" name="channel" type="url" placeholder="https://" /></label>
              </>}
              {kind === 'brand' && <>
                <label className="field">Company or brand<input className="input" name="company" /></label>
                <label className="field">Interested in<select className="input" name="interest"><option>Sponsored stream</option><option>Lakas ng Lima sponsorship</option><option>Weekend Palooza sponsorship</option><option>Selling in Mother Tony's Store</option></select></label>
              </>}
            </div>
            <Trap />
            {kind !== 'updates' && <label className="field">{kind === 'streamer' ? 'What would you like help with?' : kind === 'brand' ? 'What would you like to promote, and when?' : 'Your message'}<textarea className="input" name="message" /></label>}
            {kind === 'streamer' && <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.5 }}><input type="checkbox" name="consent" style={{ width: 20, height: 20, marginTop: 2 }} />I&apos;m 18 or older, or I have a parent or guardian&apos;s permission.</label>}
            {err && <p role="alert" style={{ margin: 0, color: '#C2002F', fontWeight: 600, fontSize: 15 }}>{err}</p>}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--muted)', maxWidth: 340 }}>{kind === 'updates' ? 'We only email about launches and applications. Leave any time.' : 'Only the Kutitap team sees this. We reply within a few working days.'} <Link href="/privacy">How we use your details</Link></span>
              <button className="btn btn-dark" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : kind === 'streamer' ? 'Send application' : kind === 'brand' ? 'Send enquiry' : kind === 'updates' ? 'Keep me updated' : 'Send message'}</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
