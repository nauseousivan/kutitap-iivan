'use client';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { EventItem, HomeContent, Programme, Talent } from '@/lib/data';
import { moments, services } from '@/lib/data';
import { Star } from './Nav';

export function Reveal({ children, delay = 0, y = 24 }: { children: React.ReactNode; delay?: number; y?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }}
      transition={{ type: 'spring', stiffness: 120, damping: 20, delay }}>{children}</motion.div>
  );
}

/* ---------- Who we are ---------- */
export function About({ home, names }: { home: HomeContent; names: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-40, 80]);
  return (
    <section id="about" className="section" ref={ref}>
      <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 56, alignItems: 'center' }}>
        <div style={{ position: 'relative', height: 540 }}>
          <motion.img src="/img/hl-22.jpg" alt="Kutitap community at Weekend Palooza" style={{ y: y1, position: 'absolute', left: 0, top: 20, width: '72%', height: 420, objectFit: 'cover', borderRadius: 30, boxShadow: '0 30px 60px rgba(18,18,40,.18)' }} />
          <motion.img src="/img/team-2.jpg" alt="Member of the Weekend Palooza team" style={{ y: y2, position: 'absolute', right: 0, bottom: 0, width: '46%', height: 300, objectFit: 'cover', borderRadius: 26, border: '6px solid var(--bg)', boxShadow: '0 20px 40px rgba(18,18,40,.18)' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Reveal><span className="eyebrow"><Star size={14} /> {home.who_title}</span></Reveal>
          <Reveal delay={.05}><h2 className="h2">Legit, registered, and here for creators.</h2></Reveal>
          <Reveal delay={.1}><p className="lead">{home.who_text}</p></Reveal>
          <Reveal delay={.15}>
            <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>You might know us as</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {names.map((n) => <span key={n} style={{ fontSize: 14, fontWeight: 500, padding: '8px 12px', borderRadius: 999, background: 'var(--bg)' }}>{n}</span>)}
              </div>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55 }}>{home.mission_text}</p>
            </div>
          </Reveal>
          <Reveal delay={.2}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 14 }}>
              <span style={{ padding: '10px 14px', borderRadius: 14, background: '#fff', boxShadow: 'var(--shadow)' }}>Registered in the Philippines (SEC)</span>
              <span style={{ padding: '10px 14px', borderRadius: 14, background: '#fff', boxShadow: 'var(--shadow)' }}>England and Wales, no. 15636941</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Programmes: app-icon grid + bottom sheet ---------- */
export function Programmes({ items }: { items: Programme[] }) {
  const [open, setOpen] = useState<Programme | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <section id="programmes" className="section" style={{ background: '#fff' }}>
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 640 }}>
          <Reveal><span className="eyebrow"><Star size={14} /> Many faces, one heart</span></Reveal>
          <Reveal delay={.05}><h2 className="h2">Our programmes</h2></Reveal>
          <Reveal delay={.1}><p className="lead">Tap one for a quick look, then open its page.</p></Reveal>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 28 }}>
          {items.map((p, i) => (
            <motion.button key={p.id} layoutId={'prog-' + p.id} onClick={() => setOpen(p)}
              initial={{ opacity: 0, scale: .8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.05 }}
              whileHover={{ y: -6 }} whileTap={{ scale: .92 }}
              style={{ all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
              <span style={{ width: 120, height: 120, borderRadius: 34, overflow: 'hidden', position: 'relative', background: p.color, boxShadow: '0 16px 30px rgba(18,18,40,.16)' }}>
                <img src={p.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: .85 }} />
                <span style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, transparent 30%, ${p.color})` }} />
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <strong style={{ fontSize: 15, fontWeight: 600 }}>{p.name}</strong>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{p.kind}</span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(18,18,40,.45)', backdropFilter: 'blur(6px)', zIndex: 80, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <motion.div role="dialog" aria-modal="true" aria-label={open.name} onClick={(e) => e.stopPropagation()}
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 120) setOpen(null); }}
              style={{ width: 'min(760px, 100%)', maxHeight: '88vh', overflowY: 'auto', background: '#fff', borderRadius: '32px 32px 0 0', boxShadow: '0 -20px 60px rgba(0,0,0,.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'center', padding: 10 }}><span style={{ width: 44, height: 5, borderRadius: 9, background: 'rgba(18,18,40,.18)' }} /></div>
              <div style={{ position: 'relative', height: 300, margin: '0 16px', borderRadius: 26, overflow: 'hidden', background: open.color }}>
                <img src={open.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 40%, ${open.color}ee)` }} />
                <span style={{ position: 'absolute', left: 22, bottom: 20, color: '#fff', fontSize: 14, fontWeight: 600 }}>{open.kind}</span>
              </div>
              <div style={{ padding: '24px 28px 36px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h3 style={{ margin: 0, fontSize: 34, fontWeight: 600, letterSpacing: '-0.025em' }}>{open.name}</h3>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 500 }}>{open.tagline}</p>
                <p className="lead" style={{ fontSize: 17 }}>{open.description}</p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                  <a href={`/programmes/${open.slug}`} className="btn btn-dark">Open {open.name}</a>
                  {open.link_url && <a href={open.link_url} target="_blank" rel="noreferrer" className="btn btn-light">{open.link_label ?? 'Visit'}</a>}
                  <button className="btn btn-light" onClick={() => setOpen(null)}>Close</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- What we do: Today-style cards that expand ---------- */
export function Services() {
  const [open, setOpen] = useState<string | null>(null);
  const cur = services.find((s) => s.id === open);
  return (
    <section className="section">
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 36 }}>
        <Reveal><span className="eyebrow"><Star size={14} /> What we do</span></Reveal>
        <Reveal delay={.05}><h2 className="h2">From first stream to full-time creator.</h2></Reveal>
      </div>
      <div className="no-scrollbar" style={{ display: 'flex', gap: 18, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '8px max(20px, calc((100% - 1200px) / 2)) 24px' }}>
        {services.map((s, i) => (
          <motion.button key={s.id} layoutId={'svc-' + s.id} onClick={() => setOpen(s.id)}
            initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 140, damping: 20 }}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: .97 }}
            style={{ all: 'unset', cursor: 'pointer', flex: '0 0 clamp(260px, 28vw, 340px)', height: 440, borderRadius: 30, overflow: 'hidden', position: 'relative', scrollSnapAlign: 'center', boxShadow: '0 20px 40px rgba(18,18,40,.14)', background: '#222' }}>
            <motion.img layoutId={'svc-img-' + s.id} src={s.image} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(18,18,40,.05) 30%, rgba(18,18,40,.85))' }} />
            <span style={{ position: 'absolute', left: 22, right: 22, bottom: 22, color: '#fff', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <strong style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>{s.title}</strong>
              <span style={{ fontSize: 14, opacity: .8 }}>Tap to read</span>
            </span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {cur && (
          <motion.div key="svc-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(18,18,40,.5)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div layoutId={'svc-' + cur.id} role="dialog" aria-modal="true" aria-label={cur.title} onClick={(e) => e.stopPropagation()}
              style={{ width: 'min(640px, 100%)', borderRadius: 32, overflow: 'hidden', background: '#fff' }}>
              <motion.img layoutId={'svc-img-' + cur.id} src={cur.image} alt="" style={{ width: '100%', height: 320, objectFit: 'cover' }} />
              <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ margin: 0, fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>{cur.title}</h3>
                <p className="lead">{cur.text}</p>
                <button className="btn btn-dark" style={{ alignSelf: 'flex-start', marginTop: 6 }} onClick={() => setOpen(null)}>Close</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- Moments: dark stage with drag carousel ---------- */
export function Moments() {
  const track = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => { const f = () => { if (track.current) setW(track.current.scrollWidth - track.current.offsetWidth); }; f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return (
    <section className="section" style={{ background: 'var(--stage)', color: '#fff', overflow: 'hidden' }}>
      <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap', marginBottom: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Reveal><span className="eyebrow" style={{ color: '#B9B9E6' }}><Star size={14} /> Moments</span></Reveal>
          <Reveal delay={.05}><h2 className="h2">Learn, laugh and grow together.</h2></Reveal>
        </div>
        <span style={{ fontSize: 14, color: '#B9B9E6' }}>Drag to explore →</span>
      </div>
      <div ref={track} style={{ overflow: 'hidden', cursor: 'grab' }}>
        <motion.div drag="x" dragConstraints={{ left: -w - 40, right: 0 }} whileTap={{ cursor: 'grabbing' }}
          style={{ display: 'flex', gap: 18, padding: '0 max(20px, calc((100vw - 1200px) / 2))', width: 'max-content' }}>
          {moments.map((m, i) => (
            <motion.div key={m} initial={{ opacity: 0, y: 40, rotate: i % 2 ? 3 : -3 }} whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 1.5 : -1.5 }} viewport={{ once: true }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 18 }} whileHover={{ rotate: 0, scale: 1.03 }}
              style={{ width: i % 3 === 0 ? 460 : 300, height: 380, borderRadius: 28, overflow: 'hidden', flexShrink: 0, boxShadow: '0 30px 60px rgba(0,0,0,.35)' }}>
              <img src={m} alt="Kutitap community moment" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Events with segmented control ---------- */
export function Events({ items }: { items: EventItem[] }) {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const list = items.filter((e) => e.status === tab);
  return (
    <section id="events" className="section">
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Reveal><span className="eyebrow"><Star size={14} /> Events</span></Reveal>
            <Reveal delay={.05}><h2 className="h2">Meet us in real life.</h2></Reveal>
          </div>
          <div role="tablist" aria-label="Events" style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(18,18,40,.07)' }}>
            {(['upcoming', 'past'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                style={{ position: 'relative', border: 0, background: 'transparent', padding: '10px 22px', borderRadius: 999, cursor: 'pointer', fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>
                {tab === t && <motion.span layoutId="seg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: '#fff', boxShadow: 'var(--shadow)' }} />}
                <span style={{ position: 'relative' }}>{t === 'upcoming' ? 'Upcoming' : 'Past'}</span>
              </button>
            ))}
          </div>
        </div>
        <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
          <AnimatePresence mode="popLayout">
            {list.map((e) => (
              <motion.article key={e.id} layout initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .94 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: 200, overflow: 'hidden', background: 'var(--stage)' }}><img src={e.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: tab === 'upcoming' ? 'var(--iris)' : 'var(--muted)' }}>{e.date_label}</span>
                  <h3 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em' }}>{e.title}</h3>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: 'var(--muted)' }}>{e.description}</p>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{e.location}</span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Talent ---------- */
export function TalentRow({ items }: { items: Talent[] }) {
  return (
    <section className="section" style={{ background: '#fff' }}>
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Reveal><span className="eyebrow"><Star size={14} /> On Kumu</span></Reveal>
          <Reveal delay={.05}><h2 className="h2">Faces you can catch live.</h2></Reveal>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 18 }}>
          {items.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.06}>
              <motion.a href={`https://kumu.live/${t.handle}`} target="_blank" rel="noreferrer" whileHover={{ y: -6 }}
                style={{ textDecoration: 'none', display: 'flex', gap: 14, alignItems: 'center', padding: 14, borderRadius: 24, background: 'var(--bg)' }}>
                <span style={{ position: 'relative', flexShrink: 0 }}>
                  <img src={t.image_url} alt="" style={{ width: 72, height: 72, borderRadius: 22, objectFit: 'cover', background: '#fff' }} />
                  {t.live && <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: 9, background: 'var(--pink)', border: '3px solid #fff' }} />}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <strong style={{ fontSize: 17, fontWeight: 600 }}>{t.name}</strong>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>{t.platform} · {t.handle}</span>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t.bio}</span>
                </span>
              </motion.a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
