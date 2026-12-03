'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useMotionValueEvent } from 'motion/react';
import { useState } from 'react';

export function Star({ size = 18, color = '#F5B301' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill={color} d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 650, fontSize: 18, letterSpacing: '-0.02em', color: light ? '#fff' : 'var(--ink)' }}>
      <motion.span animate={{ rotate: [0, 90, 90, 180] }} transition={{ duration: 6, repeat: Infinity, times: [0, 0.15, 0.85, 1], ease: 'easeInOut' }} style={{ display: 'inline-flex' }}>
        <Star size={20} />
      </motion.span>
      kutitap
    </span>
  );
}

const links = [
  { href: '/#about', label: 'About', icon: 'M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z' },
  { href: '/#programmes', label: 'Programmes', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { href: '/#events', label: 'Events', icon: 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4' },
  { href: '/join', label: 'Join', icon: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z' },
];

export default function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 24));
  const path = usePathname();
  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        style={{ position: 'fixed', top: 14, left: 0, right: 0, zIndex: 50, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
        <nav aria-label="Main" style={{
          pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 8px 8px 18px', borderRadius: 999,
          background: solid ? 'rgba(255,255,255,.78)' : 'rgba(255,255,255,.55)', backdropFilter: 'saturate(180%) blur(20px)', WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          boxShadow: solid ? '0 8px 30px rgba(18,18,40,.12)' : '0 2px 10px rgba(18,18,40,.05)', border: '1px solid rgba(255,255,255,.6)', transition: 'background .3s, box-shadow .3s',
          width: 'min(760px, calc(100% - 28px))', justifyContent: 'space-between',
        }}>
          <Link href="/" aria-label="Kutitap home" style={{ textDecoration: 'none' }}><Logo /></Link>
          <div className="hide-sm" style={{ display: 'flex', gap: 2 }}>
            {links.slice(0, 3).map((l) => (
              <Link key={l.href} href={l.href} style={{ textDecoration: 'none', fontSize: 15, fontWeight: 500, padding: '10px 14px', borderRadius: 999, color: 'var(--ink)' }}>{l.label}</Link>
            ))}
          </div>
          <Link href="/join" className="btn btn-dark" style={{ minHeight: 42, padding: '0 18px', fontSize: 15 }}>{path === '/join' ? 'Join us' : 'Join Kutitap'}</Link>
        </nav>
      </motion.header>

      <nav aria-label="Tabs" className="show-sm" style={{
        position: 'fixed', bottom: 12, left: 12, right: 12, zIndex: 50, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: 6, borderRadius: 24,
        background: 'rgba(255,255,255,.82)', backdropFilter: 'saturate(180%) blur(20px)', WebkitBackdropFilter: 'saturate(180%) blur(20px)', boxShadow: '0 10px 30px rgba(18,18,40,.16)',
      }}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '8px 0', fontSize: 11, fontWeight: 600, color: 'var(--ink)', borderRadius: 18 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d={l.icon} /></svg>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
