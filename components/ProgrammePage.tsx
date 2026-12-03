'use client';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import type { Programme } from '@/lib/data';
import type { Block, Detail } from '@/lib/details';
import { supabase } from '@/lib/db';
import { Reveal } from './Sections';
import { Star } from './Nav';

export default function ProgrammePage({ p, d, others }: { p: Programme; d: Detail; others: Programme[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);
  const soon = d.status === 'coming-soon';
  return (
    <main>
      <section ref={ref} style={{ position: 'relative', minHeight: 620, overflow: 'hidden', display: 'flex', alignItems: 'flex-end', background: p.color }}>
        <motion.img src={d.hero} alt="" style={{ scale, opacity: fade, position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: soon ? 'grayscale(.4) blur(2px)' : undefined }} />
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(18,18,40,.15) 0%, ${p.color}cc 70%, ${p.color} 100%)` }} />
        <div className="wrap" style={{ position: 'relative', padding: '140px 0 56px', color: '#fff', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link href="/#programmes" style={{ textDecoration: 'none', fontSize: 14, fontWeight: 600, padding: '8px 14px', borderRadius: 999, background: 'rgba(255,255,255,.2)', backdropFilter: 'blur(12px)' }}>← Programmes</Link>
            <span style={{ fontSize: 14, fontWeight: 600, padding: '8px 14px', borderRadius: 999, background: 'rgba(255,255,255,.2)', backdropFilter: 'blur(12px)' }}>{p.kind}</span>
            {soon && <motion.span animate={{ opacity: [1, .55, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ fontSize: 14, fontWeight: 700, padding: '8px 14px', borderRadius: 999, background: '#fff', color: 'var(--ink)' }}>Coming soon</motion.span>}
          </motion.div>
          <motion.h1 className="h1" initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ type: 'spring', stiffness: 120, damping: 18, delay: .1 }}>{p.name}</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .35 }} style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>{p.tagline}</motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .45 }} style={{ margin: 0, fontSize: 18, lineHeight: 1.55, maxWidth: 680, opacity: .92 }}>{p.description}</motion.p>
          {d.actions && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .55 }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
            {d.actions.map((a, i) => <a key={a.label} href={a.href} target={a.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="btn" style={{ background: i === 0 ? '#fff' : 'rgba(255,255,255,.18)', color: i === 0 ? 'var(--ink)' : '#fff', backdropFilter: 'blur(12px)' }}>{a.label}</a>)}
          </motion.div>}
        </div>
      </section>

      {d.stats && (
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginTop: -28, position: 'relative' }}>
          {d.stats.map((s, i) => (
            <motion.div key={s.label} className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .6 + i * .08, type: 'spring', stiffness: 160, damping: 18 }} style={{ padding: '18px 22px' }}>
              <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>{s.label}</span>
              <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>{s.value}</div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 88, padding: '88px 0 104px' }}>
        {d.blocks.map((b, i) => <BlockView key={i} b={b} color={p.color} />)}
        {soon && <Notify name={p.name} color={p.color} />}
      </div>

      <section style={{ background: '#fff', padding: '72px 0' }}>
        <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em' }}>More from Kutitap</h2>
          <div className="no-scrollbar" style={{ display: 'flex', gap: 22, overflowX: 'auto', paddingBottom: 6 }}>
            {others.map((o) => (
              <motion.div key={o.id} whileHover={{ y: -6 }} whileTap={{ scale: .95 }} style={{ flexShrink: 0 }}>
                <Link href={`/programmes/${o.slug}`} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 130, textAlign: 'center' }}>
                  <span style={{ width: 96, height: 96, borderRadius: 28, overflow: 'hidden', position: 'relative', background: o.color, boxShadow: '0 12px 24px rgba(18,18,40,.14)' }}>
                    <img src={o.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: .85 }} />
                    <span style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, transparent 30%, ${o.color})` }} />
                  </span>
                  <strong style={{ fontSize: 14, fontWeight: 600 }}>{o.name}</strong>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Head({ title, intro }: { title: string; intro?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24, maxWidth: 720 }}>
      <Reveal><h2 className="h2" style={{ fontSize: 'clamp(28px, 3.4vw, 40px)' }}>{title}</h2></Reveal>
      {intro && <Reveal delay={.05}><p className="lead">{intro}</p></Reveal>}
    </div>
  );
}

function BlockView({ b, color }: { b: Block; color: string }) {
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
          <span style={{ width: 36, height: 36, borderRadius: 12, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{i + 1}</span>
          <strong style={{ fontSize: 18, fontWeight: 600 }}>{it.title}</strong><span style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--muted)' }}>{it.text}</span></div></Reveal></li>)}
      </ol></section>
  );
  if (b.type === 'gallery') return (
    <section><Head title={b.title} intro={b.intro} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        {b.images.map((src, i) => <motion.div key={src} initial={{ opacity: 0, scale: .9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * .05, type: 'spring', stiffness: 160, damping: 18 }} whileHover={{ scale: 1.03 }}
          style={{ aspectRatio: '4 / 5', borderRadius: 24, overflow: 'hidden', boxShadow: 'var(--shadow)' }}><img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>)}
      </div></section>
  );
  if (b.type === 'people') return (
    <section><Head title={b.title} intro={b.intro} />
      {b.images && <div className="no-scrollbar" style={{ display: 'flex', gap: 14, overflowX: 'auto', marginBottom: 18 }}>
        {b.images.map((src) => <img key={src} src={src} alt="" style={{ width: 200, height: 240, objectFit: 'cover', borderRadius: 24, flexShrink: 0 }} />)}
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

function Notify({ name, color }: { name: string; color: string }) {
  const [done, setDone] = useState(false), [err, setErr] = useState('');
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const email = String(new FormData(e.currentTarget).get('email') || '').trim();
    if (!email.includes('@')) { setErr('Enter a valid email.'); return; }
    const sb = supabase(); if (sb) await sb.from('messages').insert({ kind: 'hello', name: 'Notify me', email, message: `Please tell me when ${name} launches.`, details: { programme: name } });
    setDone(true);
  }
  return (
    <Reveal>
      <div style={{ borderRadius: 32, padding: 'clamp(28px, 4vw, 48px)', background: color, color: '#fff', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Star size={32} color="#fff" />
        <h2 className="h2" style={{ fontSize: 'clamp(28px, 3.4vw, 40px)' }}>Be the first to know.</h2>
        <p style={{ margin: 0, fontSize: 18, opacity: .9 }}>Leave your email and we will tell you when {name} launches.</p>
        {done ? <p role="status" style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>Thanks! We will be in touch.</p> : (
          <form onSubmit={go} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }} noValidate>
            <label style={{ flex: '1 1 260px' }}><span style={{ position: 'absolute', left: -9999 }}>Email</span><input className="input" name="email" type="email" placeholder="you@email.com" style={{ width: '100%', border: 0 }} /></label>
            <button className="btn" style={{ background: 'var(--ink)', color: '#fff' }}>Notify me</button>
          </form>
        )}
        {err && <p role="alert" style={{ margin: 0, fontWeight: 600 }}>{err}</p>}
      </div>
    </Reveal>
  );
}
