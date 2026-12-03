'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { HomeContent } from '@/lib/data';
import { Star } from './Nav';

const deck = [
  { src: '/img/hl-group4.jpg', label: 'Weekend Palooza' },
  { src: '/img/team-1.jpg', label: 'The Palooza team' },
  { src: '/img/hl-22-t1.jpg', label: 'Weekend Palooza 2023' },
  { src: '/img/livestreaming.jpg', label: 'Live on Kumu' },
  { src: '/img/hl-22.jpg', label: 'Our community' },
];

function useClock(tz: string) {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }));
    f(); const id = setInterval(f, 15000); return () => clearInterval(id);
  }, [tz]);
  return t;
}

export default function Hero({ home }: { home: HomeContent }) {
  const [order, setOrder] = useState(deck.map((_, i) => i));
  const [paused, setPaused] = useState(false);
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  useEffect(() => { if (paused) return; const id = setInterval(next, 3600); return () => clearInterval(id); }, [paused]);
  const manila = useClock('Asia/Manila'), london = useClock('Europe/London');
  const words = home.hero_title.split(' ');

  return (
    <section style={{ position: 'relative', overflow: 'hidden', paddingTop: 120 }}>
      <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}
        style={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 50% at 80% 30%, rgba(80,80,240,.12), transparent 70%), radial-gradient(40% 40% at 10% 80%, rgba(245,179,1,.12), transparent 70%)' }} />
      <div className="wrap" style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 56, alignItems: 'center', minHeight: 680, paddingBottom: 64 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <motion.span className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}
            style={{ alignSelf: 'flex-start', background: '#fff', padding: '8px 14px', borderRadius: 999, boxShadow: 'var(--shadow)', color: 'var(--ink)' }}>
            <Star size={14} /> {home.hero_eyebrow}
          </motion.span>
          <h1 className="h1" aria-label={home.hero_title}>
            {words.map((w, i) => (
              <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.15 + i * 0.06, type: 'spring', stiffness: 200, damping: 22 }} style={{ display: 'inline-block', marginRight: '0.24em' }}>{w}</motion.span>
            ))}
          </h1>
          <motion.p className="lead" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .6 }} style={{ maxWidth: 520 }}>{home.hero_text}</motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75 }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/join" className="btn btn-dark">Join Kutitap</Link>
            <Link href="#programmes" className="btn btn-light">Explore programmes</Link>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
            {[['Manila', manila], ['London', london]].map(([c, t]) => (
              <span key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 16, padding: '10px 14px', boxShadow: 'var(--shadow)', fontSize: 14 }}>
                <span style={{ width: 8, height: 8, borderRadius: 9, background: '#2BB673' }} />
                <span style={{ color: 'var(--muted)' }}>{c}</span><strong style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{t || '--:--'}</strong>
              </span>
            ))}
          </motion.div>
        </div>

        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} style={{ position: 'relative', height: 560, perspective: 1200 }}>
          <AnimatePresence initial={false}>
            {order.slice(0, 4).map((idx, pos) => {
              const c = deck[idx];
              return (
                <motion.div key={idx} layout
                  drag={pos === 0 ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7}
                  onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 80) next(); }}
                  initial={{ opacity: 0, scale: 0.8, y: 60 }}
                  animate={{ opacity: pos === 3 ? 0.5 : 1, scale: 1 - pos * 0.06, y: pos * -26, rotate: pos === 0 ? 0 : (pos % 2 ? 5 : -5) * pos * 0.7, zIndex: 10 - pos }}
                  exit={{ opacity: 0, x: -260, rotate: -14, transition: { duration: .35 } }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  whileTap={pos === 0 ? { scale: 0.98, cursor: 'grabbing' } : undefined}
                  style={{ position: 'absolute', inset: '40px 30px 0', borderRadius: 34, overflow: 'hidden', background: '#ddd', boxShadow: '0 30px 60px rgba(18,18,40,.22)', cursor: pos === 0 ? 'grab' : 'default', touchAction: 'pan-y' }}>
                  <img src={c.src} alt={c.label} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: 18, background: 'rgba(255,255,255,.72)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}>
                    <strong style={{ fontWeight: 600 }}>{c.label}</strong>
                    {pos === 0 && <span style={{ fontSize: 13, color: 'var(--muted)' }}>Swipe</span>}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
