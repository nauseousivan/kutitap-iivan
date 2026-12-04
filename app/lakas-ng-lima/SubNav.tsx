'use client';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

const items = [['how', 'How to join'], ['rules', 'Rules'], ['prizes', 'Prizes'], ['teams', 'Teams'], ['fame', 'Hall of Fame'], ['help', 'Questions']] as const;

/** Sticky section tabs that follow your scroll, like the separate pages on the original site. */
export default function SubNav() {
  const [on, setOn] = useState<string>('how');
  useEffect(() => {
    const els = items.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); }); }, { rootMargin: '-40% 0px -55% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Lakas ng Lima sections" style={{ position: 'sticky', top: 76, zIndex: 20, paddingTop: 28 }}>
      <div className="wrap no-scrollbar" style={{ display: 'flex', gap: 4, overflowX: 'auto', padding: 5, borderRadius: 999, background: '#000', width: 'fit-content', maxWidth: 'calc(100% - 40px)' }}>
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} style={{ position: 'relative', flexShrink: 0, padding: '10px 18px', borderRadius: 999, textDecoration: 'none', fontWeight: 700, fontSize: 15, color: on === id ? '#000' : '#fff' }}>
            {on === id && <motion.span layoutId="lnltab" transition={{ type: 'spring', stiffness: 400, damping: 32 }} style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'var(--sun)' }} />}
            <span style={{ position: 'relative' }}>{label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
