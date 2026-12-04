'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState } from 'react';
import type { Programme } from '@/lib/data';
import type { Block, Detail } from '@/lib/details';
import { sendMessage, Trap } from './ContactForm';
import { Reveal, Sheet } from './Sections';
import Sticker from './Sticker';
import SignupForm from './SignupForm';
import { Star } from './Nav';

export default function ProgrammePage({ p, d, others }: { p: Programme; d: Detail; others: Programme[] }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const soon = d.status === 'coming-soon';
  return (
    <main>
      <section ref={ref} style={{ position: 'relative', minHeight: '88svh', overflow: 'hidden', paddingTop: 120, paddingBottom: 90, display: 'flex', alignItems: 'center' }}>
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 48, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'relative', zIndex: 2 }}>
            <motion.div initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 15, fontWeight: 700 }}>
              <Link href="/#programmes" style={{ textDecoration: 'none', padding: '8px 16px', borderRadius: 999, boxShadow: 'inset 0 0 0 2px #000' }}>All programmes</Link>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, background: '#fff' }}><span style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />{p.kind}</span>
              {soon && <motion.span animate={{ rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 2.4 }} style={{ padding: '8px 16px', borderRadius: 999, background: '#000', color: 'var(--sun)' }}>Coming soon</motion.span>}
            </motion.div>
            <motion.h1 className="display" initial={still ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 130, damping: 16, delay: .1 }}
              style={{ fontSize: 'clamp(56px, 8.4vw, 128px)' }}>{p.name}</motion.h1>
            <motion.p initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .3 }} style={{ margin: 0, fontSize: 'clamp(20px, 2vw, 26px)', fontWeight: 700, letterSpacing: '-0.01em' }}>{p.tagline}</motion.p>
            <motion.p className="lead" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .4 }} style={{ fontWeight: 500 }}>{p.description}</motion.p>
            {d.actions && <motion.div initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
              {d.actions.map((a, i) => <a key={a.label} href={a.href} target={a.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className={'btn ' + (i === 0 ? 'btn-dark' : 'btn-outline')}>{a.label}</a>)}
            </motion.div>}
          </div>
          <div style={{ position: 'relative', height: 'clamp(340px, 40vw, 520px)' }}>
            <div style={{ position: 'absolute', right: '6%', top: 0 }}><Sticker src={d.hero} w="clamp(230px, 26vw, 380px)" h="clamp(270px, 30vw, 440px)" rotate={5} drag bounds={ref} delay={.25} /></div>
            <div style={{ position: 'absolute', left: '4%', bottom: 0 }}><Sticker src={p.image_url} w="clamp(150px, 15vw, 220px)" h="clamp(150px, 15vw, 220px)" rotate={-8} drag bounds={ref} delay={.4} /></div>
            <motion.div aria-hidden="true" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 18, ease: 'linear' }} style={{ position: 'absolute', left: '40%', top: '8%' }}><Star size={64} color={p.color} /></motion.div>
          </div>
        </div>
      </section>

      <Sheet tone="paper" z={2}>
        {d.stats && (
          <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, paddingTop: 64 }}>
            {d.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * .06}><div className="card" style={{ padding: '18px 22px' }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{s.label}</span>
                <div style={{ fontSize: 30, fontWeight: 800, fontStretch: '80%', letterSpacing: '-0.03em' }}>{s.value}</div>
              </div></Reveal>
            ))}
          </div>
        )}
        <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 96, padding: '80px 0 120px' }}>
          {d.blocks.map((b, i) => <BlockView key={i} b={b} color={p.color} slug={p.slug} />)}
          {soon && <Notify name={p.name} />}
        </div>
      </Sheet>

      <Sheet tone="ink" z={3}>
        <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 28, padding: '80px 0 60px' }}>
          <h2 className="h2" style={{ color: 'var(--sun)', fontSize: 'clamp(36px, 4.4vw, 60px)' }}>More from Kutitap</h2>
          <div className="no-scrollbar" style={{ display: 'flex', gap: 26, overflowX: 'auto', padding: '10px 4px 14px' }}>
            {others.map((o, i) => (
              <motion.div key={o.id} whileHover={{ y: -8, rotate: i % 2 ? 3 : -3 }} whileTap={{ scale: .95 }} style={{ flexShrink: 0 }}>
                <Link href={`/programmes/${o.slug}`} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 12, width: 180 }}>
                  <div className="sticker" style={{ width: 180, height: 180 }}><img src={o.image_url} alt="" /></div>
                  <strong style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>{o.name}</strong>
                  <span style={{ fontSize: 14, color: 'rgba(255,255,255,.65)', marginTop: -8 }}>{o.kind}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </Sheet>
    </main>
  );
}

function Head({ title, intro }: { title: string; intro?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24, maxWidth: 720 }}>
      <Reveal><h2 className="h2" style={{ fontSize: 'clamp(34px, 4.2vw, 58px)' }}>{title}</h2></Reveal>
      {intro && <Reveal delay={.05}><p className="lead">{intro}</p></Reveal>}
    </div>
  );
}

function BlockView({ b, color, slug }: { b: Block; color: string; slug: string }) {
  if (b.type === 'signup') return (
    <section id={b.form === 'open_stage' ? 'open-stage' : 'volunteer'} style={{ scrollMarginTop: 110 }}><Head title={b.title} intro={b.intro} />
      <SignupForm programme={slug} form={b.form} open={b.open} /></section>
  );
  if (b.type === 'cards') return (
    <section><Head title={b.title} intro={b.intro} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${b.cols && b.cols >= 4 ? 190 : 260}px), 1fr))`, gap: 14 }}>
        {b.items.map((it, i) => <Reveal key={it.title} delay={i * .05}><div className="card" style={{ padding: 22, height: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: 4, background: color }} /><strong style={{ fontSize: 18, fontWeight: 600 }}>{it.title}</strong><span style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--muted)' }}>{it.text}</span></div></Reveal>)}
      </div></section>
  );
  if (b.type === 'steps') return (
    <section><Head title={b.title} intro={b.intro} />
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 14 }}>
        {b.items.map((it, i) => <li key={it.title}><Reveal delay={i * .07}><div className="card" style={{ padding: 22, height: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ width: 38, height: 38, borderRadius: 12, background: '#000', color: 'var(--sun)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{i + 1}</span>
          <strong style={{ fontSize: 18, fontWeight: 600 }}>{it.title}</strong><span style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--muted)' }}>{it.text}</span></div></Reveal></li>)}
      </ol></section>
  );
  if (b.type === 'gallery') return (
    <section><Head title={b.title} intro={b.intro} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        {b.images.map((src, i) => <motion.div key={src} initial={{ opacity: 0, scale: .9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * .05, type: 'spring', stiffness: 160, damping: 18 }} whileHover={{ scale: 1.03 }}
          className="sticker" style={{ aspectRatio: '4 / 5', rotate: [-2, 2, -1, 1.5][i % 4] }}><img src={src} alt="" /></motion.div>)}
      </div></section>
  );
  if (b.type === 'people') return (
    <section><Head title={b.title} intro={b.intro} />
      {b.images && <div className="no-scrollbar" style={{ display: 'flex', gap: 14, overflowX: 'auto', marginBottom: 18 }}>
        {b.images.map((src, i) => <div key={src} className="sticker" style={{ width: 200, height: 240, flexShrink: 0, rotate: `${[-3, 2, -2, 3][i % 4]}deg`, margin: '10px 0' }}><img src={src} alt="" /></div>)}
      </div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 10 }}>
        {b.items.map((it, i) => <Reveal key={it.name} delay={i * .04}><div style={{ padding: '14px 18px', borderRadius: 18, background: '#fff', display: 'flex', flexDirection: 'column', gap: 2 }}><strong style={{ fontWeight: 600 }}>{it.name}</strong><span style={{ fontSize: 14, color: 'var(--muted)' }}>{it.role}</span></div></Reveal>)}
      </div></section>
  );
  if (b.type === 'prizes') return (
    <section><Head title={b.title} intro={b.intro} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
        {b.items.map((it, i) => <Reveal key={it.place} delay={i * .06}><div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 6, background: i === 0 ? 'var(--ink)' : '#fff', color: i === 0 ? '#fff' : 'var(--ink)' }}>
          <span style={{ fontSize: 14, fontWeight: 600, opacity: .7 }}>{it.place}</span><strong style={{ fontSize: 40, fontWeight: 600, letterSpacing: '-0.03em' }}>{it.amount}</strong><span style={{ fontSize: 14, opacity: .7 }}>{it.note}</span></div></Reveal>)}
      </div></section>
  );
  return (
    <section><Head title={b.title} intro="We are preparing this section. Here is what it will cover." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
        {b.items.map((t, i) => (
          <Reveal key={t} delay={i * .05}>
            <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
              <strong style={{ fontSize: 17, fontWeight: 600 }}>{t}</strong>
              {[90, 70, 50].map((w, k) => <motion.span key={k} animate={{ opacity: [.35, .8, .35] }} transition={{ repeat: Infinity, duration: 1.8, delay: k * .2 + i * .1 }} style={{ height: 10, width: w + '%', borderRadius: 6, background: 'rgba(18,18,40,.1)' }} />)}
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>Details coming soon</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Notify({ name }: { name: string }) {
  const [done, setDone] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const shown = useRef(Date.now());
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const fd = new FormData(e.currentTarget); const email = String(fd.get('email') || '').trim();
    if (!email.includes('@')) { setErr('Enter a valid email.'); return; }
    setErr(''); setBusy(true);
    const problem = await sendMessage({ kind: 'updates', email, message: `Tell me when ${name} launches.`, details: { programme: name, role: 'Something else' }, website: fd.get('website'), elapsed: Date.now() - shown.current });
    setBusy(false);
    if (problem) setErr(problem); else setDone(true);
  }
  return (
    <Reveal>
      <div style={{ borderRadius: 32, padding: 'clamp(28px, 4vw, 48px)', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Star size={32} color="#FFC21A" />
        <h2 className="h2" style={{ fontSize: 'clamp(34px, 4.4vw, 60px)', color: 'var(--sun)' }}>Be the first to know.</h2>
        <p style={{ margin: 0, fontSize: 18, opacity: .9 }}>Leave your email and we will tell you when {name} launches.</p>
        {done ? <p role="status" style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>Thanks! We will be in touch.</p> : (
          <form onSubmit={go} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', position: 'relative' }} noValidate>
            <Trap />
            <label style={{ flex: '1 1 260px' }}><span style={{ position: 'absolute', left: -9999 }}>Email</span><input className="input" name="email" type="email" placeholder="you@email.com" style={{ width: '100%', border: 0 }} /></label>
            <button className="btn btn-sun" disabled={busy}>{busy ? 'Sending…' : 'Notify me'}</button>
          </form>
        )}
        {err && <p role="alert" style={{ margin: 0, fontWeight: 600 }}>{err}</p>}
      </div>
    </Reveal>
  );
}
