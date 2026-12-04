'use client';
import Link from 'next/link';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import type { EventItem, HomeContent, Programme, Talent } from '@/lib/data';
import { services } from '@/lib/data';
import Sticker from './Sticker';
import { Star } from './Nav';

export function Reveal({ children, delay = 0, y = 28 }: { children: React.ReactNode; delay?: number; y?: number }) {
  const still = useReducedMotion();
  return (
    <motion.div initial={still ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ type: 'spring', stiffness: 120, damping: 20, delay }}>
      {children}
    </motion.div>
  );
}

/** A full-width sheet that slides over the one before it and sinks back as you scroll past. */
export function Sheet({ tone, id, label, children, z }: { tone: 'sun' | 'paper' | 'ink'; id?: string; label?: string; children: React.ReactNode; z: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['end end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const dim = useTransform(scrollYProgress, [0, 1], [1, 0.45]);
  return (
    <section ref={ref} id={id} aria-label={label} className={`sheet sheet-${tone}`} style={{ zIndex: z, scrollMarginTop: 0 }}>
      <motion.div style={{ scale, opacity: dim, transformOrigin: '50% 100%' }}>{children}</motion.div>
    </section>
  );
}

/* ---------- Who we are ---------- */
export function About({ home, names }: { home: HomeContent; names: string[] }) {
  const pile = useRef<HTMLDivElement>(null);
  return (
    <Sheet tone="ink" id="about" label={home.who_title} z={2}>
      <div className="wrap section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 480px), 1fr))', gap: 'clamp(40px, 6vw, 96px)', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <Reveal><h2 className="h2" style={{ color: 'var(--sun)' }}>{home.who_title}</h2></Reveal>
          <Reveal delay={.05}><p style={{ margin: 0, fontSize: 'clamp(24px, 2.6vw, 38px)', lineHeight: 1.18, fontWeight: 600, fontStretch: '88%', letterSpacing: '-0.02em' }}>{home.who_text}</p></Reveal>
          <Reveal delay={.1}><p className="lead" style={{ color: 'rgba(255,255,255,.72)' }}>{home.mission_text}</p></Reveal>
          <Reveal delay={.15}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 14, fontWeight: 600 }}>
              {['Registered with the SEC, Philippines', 'Companies House, England and Wales · 15636941', 'Manila and London'].map((t) => (
                <span key={t} style={{ padding: '8px 14px', borderRadius: 999, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.35)' }}>{t}</span>
              ))}
            </div>
          </Reveal>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Reveal><p style={{ margin: 0, fontWeight: 700, fontSize: 18 }}>You might know us as…</p></Reveal>
          <div ref={pile} style={{ position: 'relative', minHeight: 470, borderRadius: 28, background: '#111', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: 18, bottom: 18 }}><Sticker src="/img/st/group.jpg" w={210} h={210} rotate={6} drag bounds={pile} /></div>
            {names.map((n, i) => (
              <motion.span key={n} drag dragConstraints={pile} dragElastic={.2} whileDrag={{ scale: 1.08, zIndex: 10 }} whileHover={{ scale: 1.05 }}
                initial={{ opacity: 0, y: -60, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: [-6, 4, -3, 7, -5, 3][i % 6] }} viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 180, damping: 12, delay: i * .08 }}
                style={{ position: 'absolute', left: `${[5, 38, 12, 44, 5, 34][i % 6]}%`, top: 24 + i * 70, padding: '12px 20px', borderRadius: 999, background: 'var(--sun)', color: '#000',
                  fontWeight: 800, fontStretch: '85%', fontSize: 'clamp(18px, 1.8vw, 24px)', letterSpacing: '-0.02em', cursor: 'grab', touchAction: 'none', whiteSpace: 'nowrap', boxShadow: '0 10px 20px rgba(0,0,0,.4)' }}>
                {n}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/* ---------- What we do ---------- */
export function Services() {
  const [open, setOpen] = useState<string | null>(services[0].id);
  const [hover, setHover] = useState<string | null>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26 }), y = useSpring(my, { stiffness: 260, damping: 26 });
  const shown = services.find((s) => s.id === hover && s.id !== open);
  return (
    <Sheet tone="paper" id="what-we-do" label="What we do" z={3}>
      <div className="wrap section" onPointerMove={(e) => { mx.set(e.clientX + 24); my.set(e.clientY - 90); }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 24, flexWrap: 'wrap', marginBottom: 40 }}>
          <Reveal><h2 className="h2">What we do</h2></Reveal>
          <Reveal delay={.05}><p className="lead" style={{ maxWidth: 420 }}>From your first stream to your first sponsor, with a team in your corner the whole way.</p></Reveal>
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }} onPointerLeave={() => setHover(null)}>
          {services.map((s) => {
            const on = open === s.id;
            return (
              <li key={s.id} style={{ borderTop: '2px solid #000' }} onPointerEnter={() => setHover(s.id)}>
                <button aria-expanded={on} onClick={() => setOpen(on ? null : s.id)}
                  style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '22px 0', background: 'none', border: 0, cursor: 'pointer', textAlign: 'left', color: '#000' }}>
                  <motion.span animate={{ x: hover === s.id && !on ? 14 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    style={{ fontSize: 'clamp(30px, 4.6vw, 68px)', fontWeight: 800, fontStretch: '78%', letterSpacing: '-0.04em', lineHeight: .95 }}>{s.title}</motion.span>
                  <motion.span animate={{ rotate: on ? 45 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    style={{ flexShrink: 0, width: 48, height: 48, borderRadius: 999, background: on ? '#000' : 'transparent', color: on ? 'var(--sun)' : '#000', boxShadow: 'inset 0 0 0 2px #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 500 }}>+</motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 26 }} style={{ overflow: 'hidden' }}>
                      <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap', padding: '4px 0 30px' }}>
                        <Sticker src={s.image} w={200} h={150} rotate={-3} color />
                        <p className="lead" style={{ flex: '1 1 300px', maxWidth: 560 }}>{s.text}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <AnimatePresence>
          {shown && (
            <motion.div key={shown.id} className="hide-sm" initial={{ opacity: 0, scale: .6, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 4 }} exit={{ opacity: 0, scale: .6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }} style={{ position: 'fixed', left: 0, top: 0, x, y, zIndex: 40, pointerEvents: 'none' }}>
              <div className="sticker" style={{ width: 220, height: 170 }}><img src={shown.image} alt="" /></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Sheet>
  );
}

/* ---------- Programmes: a swipeable deck ---------- */
export function Programmes({ items }: { items: Programme[] }) {
  const [order, setOrder] = useState(items.map((p) => p.id));
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  const prev = () => setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  const top = items.find((p) => p.id === order[0])!;
  const idx = items.findIndex((p) => p.id === order[0]);
  return (
    <Sheet tone="sun" id="programmes" label="Programmes" z={4}>
      <div className="wrap section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 'clamp(40px, 6vw, 90px)', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Reveal><h2 className="h2">Six ways in.</h2></Reveal>
          <Reveal delay={.05}><p className="lead" style={{ fontWeight: 500 }}>A shop, a streaming house, a creator getaway, internships and more, all under one roof. Swipe the deck or pick one below.</p></Reveal>
          <Reveal delay={.1}>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
              {items.map((p) => (
                <li key={p.id} style={{ borderTop: '2px solid rgba(0,0,0,.85)' }}>
                  <Link href={`/programmes/${p.slug}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 0', textDecoration: 'none', fontWeight: p.id === top.id ? 800 : 600, fontSize: 19 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: p.color, boxShadow: '0 0 0 2px #000' }} />{p.name}</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{p.kind}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ position: 'relative', width: 'min(100%, 420px)', height: 560 }}>
            {[...order].reverse().map((id) => {
              const p = items.find((x) => x.id === id)!;
              const pos = order.indexOf(id);
              const isTop = pos === 0;
              return (
                <motion.article key={id} aria-hidden={!isTop}
                  drag={isTop ? 'x' : false} dragSnapToOrigin dragElastic={0.7}
                  onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 600) { if (info.offset.x < 0) next(); else prev(); } }}
                  animate={{ y: pos * 12, scale: 1 - pos * 0.045, rotate: [0, -4, 3, -2, 2, -1][pos] ?? 0, opacity: pos > 3 ? 0 : 1 }}
                  whileDrag={{ rotate: 0, scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  style={{ position: 'absolute', inset: 0, zIndex: 10 - pos, background: '#fff', borderRadius: 30, padding: 16, display: 'flex', flexDirection: 'column', gap: 14,
                    boxShadow: '0 20px 40px rgba(0,0,0,.18)', cursor: isTop ? 'grab' : 'default', touchAction: 'pan-y' }}>
                  <div className={'sticker' + (isTop ? ' color' : '')} style={{ height: 250, border: 0, borderRadius: 20, boxShadow: 'none' }}><img src={p.image_url} alt="" /></div>
                  <div style={{ padding: '4px 10px 10px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />{p.kind}</span>
                    <h3 style={{ margin: 0, fontSize: 'clamp(32px, 3.4vw, 44px)', fontWeight: 800, fontStretch: '78%', letterSpacing: '-0.04em', lineHeight: .92 }}>{p.name}</h3>
                    <p style={{ margin: 0, fontSize: 17, lineHeight: 1.45, color: 'var(--muted)' }}>{p.tagline}</p>
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Link href={`/programmes/${p.slug}`} tabIndex={isTop ? 0 : -1} className="btn btn-dark" onPointerDownCapture={(e) => e.stopPropagation()}>Open page</Link>
                        {p.slug === 'gtk' && <Link href="/lakas-ng-lima" tabIndex={isTop ? 0 : -1} className="btn btn-outline" onPointerDownCapture={(e) => e.stopPropagation()}>Lakas ng Lima</Link>}
                      </span>
                      <Star size={26} color={p.color} />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button className="btn btn-outline" onClick={prev} aria-label="Previous programme">Back</button>
            <span aria-live="polite" style={{ fontWeight: 700, minWidth: 60, textAlign: 'center' }}>{idx + 1} of {items.length}</span>
            <button className="btn btn-dark" onClick={next} aria-label="Next programme">Next</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/* ---------- Moments: a pile of photos to throw around ---------- */
const pile = [
  { src: '/img/st/crowd.jpg', l: 4, t: 8, w: 250, h: 250, r: -7 }, { src: '/img/st/face-3.jpg', l: 24, t: 40, w: 190, h: 210, r: 6 },
  { src: '/img/st/party.jpg', l: 40, t: 6, w: 290, h: 220, r: 3 }, { src: '/img/st/portrait.jpg', l: 64, t: 30, w: 200, h: 250, r: -5 },
  { src: '/img/st/night.jpg', l: 80, t: 4, w: 220, h: 220, r: 8 }, { src: '/img/st/dinner.jpg', l: 10, t: 56, w: 270, h: 210, r: 4 },
  { src: '/img/st/face-4.jpg', l: 46, t: 52, w: 180, h: 200, r: -9 }, { src: '/img/st/friends.jpg', l: 74, t: 58, w: 210, h: 250, r: 5 },
  { src: '/img/st/game.jpg', l: 32, t: 70, w: 220, h: 150, r: -3 },
];
export function Moments() {
  const area = useRef<HTMLDivElement>(null);
  return (
    <Sheet tone="ink" id="moments" label="Moments" z={5}>
      <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 24, flexWrap: 'wrap' }}>
          <Reveal><h2 className="h2" style={{ color: 'var(--sun)' }}>Moments</h2></Reveal>
          <Reveal delay={.05}><p className="lead" style={{ maxWidth: 420, color: 'rgba(255,255,255,.75)' }}>Pool parties, tournaments, open stages and very long dinners. Pick one up and throw it.</p></Reveal>
        </div>
        <div ref={area} style={{ position: 'relative', height: 'clamp(560px, 62vw, 720px)', borderRadius: 32, background: '#141414' }}>
          {pile.map((p, i) => (
            <div key={p.src} style={{ position: 'absolute', left: `min(${p.l}%, calc(100% - ${Math.round(p.w * 0.62)}px))`, top: `${p.t}%` }}>
              <Sticker src={p.src} w={`clamp(${Math.round(p.w * 0.58)}px, ${(p.w / 12).toFixed(1)}vw, ${p.w}px)`} h={`clamp(${Math.round(p.h * 0.58)}px, ${(p.h / 12).toFixed(1)}vw, ${p.h}px)`} rotate={p.r} drag bounds={area} delay={i * 0.06} />
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}

/* ---------- Events and talent ---------- */
export function Events({ items, talent }: { items: EventItem[]; talent: Talent[] }) {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const list = items.filter((e) => e.status === tab);
  return (
    <Sheet tone="paper" id="events" label="Events" z={6}>
      <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 24, flexWrap: 'wrap' }}>
          <Reveal><h2 className="h2">Events</h2></Reveal>
          <div role="tablist" aria-label="Events" style={{ display: 'flex', padding: 5, borderRadius: 999, background: '#000' }}>
            {(['upcoming', 'past'] as const).map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                style={{ position: 'relative', border: 0, background: 'transparent', padding: '12px 22px', borderRadius: 999, cursor: 'pointer', fontWeight: 700, fontSize: 16, color: tab === k ? '#000' : '#fff' }}>
                {tab === k && <motion.span layoutId="evtab" transition={{ type: 'spring', stiffness: 400, damping: 30 }} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'var(--sun)' }} />}
                <span style={{ position: 'relative' }}>{k === 'upcoming' ? 'Coming up' : 'Past'}</span>
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.ul key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .25 }} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {list.map((e) => (
              <li key={e.id} style={{ borderTop: '2px solid #000', padding: '26px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 24, alignItems: 'center' }}>
                <span style={{ fontSize: 'clamp(30px, 3.6vw, 52px)', fontWeight: 800, fontStretch: '78%', letterSpacing: '-0.04em', lineHeight: .95 }}>{e.date_label}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <strong style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>{e.title}</strong>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{e.location}</span>
                  <span style={{ color: 'var(--muted)', lineHeight: 1.5 }}>{e.description}</span>
                  {e.link_url && <Link href={e.link_url} className="btn btn-dark" style={{ alignSelf: 'flex-start', marginTop: 8, minHeight: 46 }}>{e.link_label || 'See details'}</Link>}
                </div>
                <div style={{ justifySelf: 'end' }} className="hide-sm"><Sticker src={e.image_url} w={200} h={140} rotate={3} /></div>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>

        {talent.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30 }}>
            <Reveal><h3 style={{ margin: 0, fontSize: 'clamp(28px, 3vw, 40px)', fontWeight: 800, fontStretch: '80%', letterSpacing: '-0.03em' }}>Faces you&apos;ll see on stream</h3></Reveal>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
              {talent.map((t, i) => (
                <Reveal key={t.id} delay={i * .06}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: 14, borderRadius: 24, background: '#fff' }}>
                    <Sticker src={t.image_url} w={84} h={84} rotate={0} radius={999} style={{ borderWidth: 4, flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <strong style={{ fontSize: 19, fontWeight: 800 }}>{t.name}</strong>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>@{t.handle} on {t.platform}</span>
                      <span style={{ fontSize: 14, color: 'var(--muted)' }}>{t.category}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}
