'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { Star } from './Nav';

/** A moving strip on the homepage that points people to whatever is happening now. */
export default function Announce({ href, items, cta }: { href: string; items: string[]; cta: string }) {
  const still = useReducedMotion();
  const row = (k: number) => (
    <span key={k} aria-hidden={k > 0} style={{ display: 'inline-flex', alignItems: 'center', gap: 28, paddingRight: 28, flexShrink: 0 }}>
      {items.map((t) => <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 28 }}>{t}<Star size={16} color="#000" /></span>)}
      <span style={{ background: '#000', color: 'var(--sun)', padding: '8px 18px', borderRadius: 999 }}>{cta}</span><Star size={16} color="#000" />
    </span>
  );
  return (
    <Link href={href} className="announce" style={{ position: 'relative', zIndex: 2, display: 'block', background: 'var(--paper)', color: '#000', textDecoration: 'none', overflow: 'hidden', margin: '0 0 0', padding: '16px 0 56px', borderRadius: '32px 32px 0 0', marginTop: -32 }}>
      <motion.div animate={still ? undefined : { x: ['0%', '-50%'] }} transition={{ duration: 26, ease: 'linear', repeat: Infinity }}
        style={{ display: 'flex', width: 'max-content', whiteSpace: 'nowrap', fontWeight: 800, fontSize: 'clamp(18px, 1.8vw, 24px)', letterSpacing: '-0.01em', fontStretch: '85%' }}>
        {[0, 1, 2, 3].map(row)}
      </motion.div>
    </Link>
  );
}
