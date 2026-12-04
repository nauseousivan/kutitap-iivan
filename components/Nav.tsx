'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useMotionValueEvent } from 'motion/react';
import { useState } from 'react';

export function Star({ size = 18, color = '#000' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill={color} d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  const c = light ? '#FFC21A' : '#000';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontStretch: '78%', fontSize: 26, letterSpacing: '-0.04em', color: light ? '#fff' : '#000' }}>
      kutitap
      <motion.span animate={{ rotate: [0, 90, 90, 180], scale: [1, 1.25, 1, 1] }} transition={{ duration: 5, repeat: Infinity, times: [0, 0.12, 0.3, 1], ease: 'easeInOut' }} style={{ display: 'inline-flex' }}>
        <Star size={18} color={c} />
      </motion.span>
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
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 40));
  const path = usePathname();
  return (
    <>
      <header style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, pointerEvents: 'none' }}>
        <motion.nav aria-label="Main" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 240, damping: 24, delay: .6 }}
          className="wrap" style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginTop: 14, padding: '8px 8px 8px 20px', borderRadius: 999,
            background: solid ? 'rgba(255,194,26,.92)' : 'transparent', backdropFilter: solid ? 'blur(14px)' : undefined, boxShadow: solid ? '0 0 0 2px #000' : 'none', transition: 'background .3s, box-shadow .3s' }}>
          <Link href="/" aria-label="Kutitap home" style={{ textDecoration: 'none' }}><Logo /></Link>
          <div className="hide-sm" style={{ display: 'flex', gap: 4 }}>
            {[...links.slice(0, 3), { href: '/lakas-ng-lima', label: 'Lakas ng Lima' }].map((l) => (
              <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 600, padding: '10px 16px', borderRadius: 999, background: path.startsWith(l.href) && l.href.startsWith('/lakas') ? 'rgba(0,0,0,.08)' : undefined }}>{l.label}</Link>
            ))}
          </div>
          <Link href="/join" className="btn btn-dark hide-sm" style={{ minHeight: 46 }}>{path === '/join' ? 'Join us' : 'Join Kutitap'}</Link>
        </motion.nav>
      </header>

      <nav aria-label="Tabs" className="show-sm" style={{
        position: 'fixed', bottom: 12, left: 12, right: 12, zIndex: 50, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: 6, borderRadius: 26, background: '#000', boxShadow: '0 14px 30px rgba(0,0,0,.3)',
      }}>
        {links.map((l) => {
          const on = l.href === '/join' ? path === '/join' : false;
          return (
            <Link key={l.href} href={l.href} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '9px 0', fontSize: 11, fontWeight: 700, color: on ? '#000' : '#FFC21A', background: on ? '#FFC21A' : 'transparent', borderRadius: 20 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d={l.icon} /></svg>
              {l.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
