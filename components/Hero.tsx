'use client';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { HomeContent } from '@/lib/data';
import Sticker from './Sticker';
import { useIntroDone } from './Intro';

const desk = [
  { src: '/img/st/stream.jpg', w: 150, h: 190, l: '49%', t: '21%', r: 9 },
  { src: '/img/st/face-1.jpg', w: 200, h: 236, l: '61%', t: '11%', r: -8 },
  { src: '/img/st/guitar.jpg', w: 210, h: 262, l: '79%', t: '15%', r: 7 },
  { src: '/img/st/table.jpg', w: 250, h: 190, l: '52%', t: '50%', r: -4 },
  { src: '/img/st/cap.jpg', w: 168, h: 168, l: '70%', t: '41%', r: 11 },
  { src: '/img/st/face-2.jpg', w: 170, h: 200, l: '85%', t: '52%', r: -7 },
];
const mobile = [
  { src: '/img/st/face-1.jpg', w: 130, h: 152, l: '2%', t: 18, r: -8 },
  { src: '/img/st/guitar.jpg', w: 132, h: 166, l: '34%', t: 0, r: 5 },
  { src: '/img/st/face-2.jpg', w: 122, h: 146, l: '64%', t: 26, r: -5 },
];
const word = 'kutitap'.split('');

export default function Hero({ home }: { home: HomeContent }) {
  const box = useRef<HTMLElement>(null), band = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const ready = useIntroDone();
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end start'] });
  const wy = useTransform(scrollYProgress, [0, 1], [0, 140]);
  return (
    <section ref={box} style={{ position: 'relative', minHeight: '100svh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden', paddingTop: 110 }}>
      <div className="wrap" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 1240, pointerEvents: 'none' }}>
        <motion.h1 initial={still ? false : { opacity: 0, y: 24 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: .3, type: 'spring', stiffness: 140, damping: 18 }}
          style={{ margin: 0, fontStretch: '80%', fontWeight: 800, fontSize: 'clamp(38px, 4.6vw, 66px)', lineHeight: .95, letterSpacing: '-0.035em', }} className="hero-copy">
          {home.hero_title}
        </motion.h1>
        <motion.p className="lead" initial={still ? false : { opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ delay: .42 }} style={{ maxWidth: 440, fontWeight: 500 }}>{home.hero_text}</motion.p>
        <motion.div initial={still ? false : { opacity: 0, y: 12 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: .5 }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', pointerEvents: 'auto' }}>
          <Link href="/join" className="btn btn-dark">Join Kutitap</Link>
          <Link href="#programmes" className="btn btn-outline">See our programmes</Link>
        </motion.div>
        <motion.p initial={still ? false : { opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ delay: 1.1 }} style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>
          Psst: the photos move. Drag them around, tap one for colour.
        </motion.p>
      </div>

      <div className="hide-sm" style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none' }}>
        {desk.map((s, i) => (
          <div key={s.src} style={{ position: 'absolute', left: s.l, top: s.t, pointerEvents: 'auto' }}>
            <Sticker src={s.src} w={s.w} h={s.h} rotate={s.r} drag bounds={box} play={ready} delay={0.45 + i * 0.08} />
          </div>
        ))}
      </div>

      <div ref={band} className="show-sm" style={{ position: 'relative', height: 200, margin: '26px 20px 0', zIndex: 3 }}>
        {mobile.map((s, i) => (
          <div key={s.src} style={{ position: 'absolute', left: s.l, top: s.t }}>
            <Sticker src={s.src} w={s.w} h={s.h} rotate={s.r} drag bounds={box} play={ready} delay={0.45 + i * 0.1} />
          </div>
        ))}
      </div>

      <motion.div aria-hidden="true" style={{ y: wy, position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center', marginBottom: 'calc(44px + 3vw)', userSelect: 'none' }}>
        {word.map((c, i) => (
          <motion.span key={i} className="display" initial={still ? false : { y: '70%', opacity: 0, rotate: i % 2 ? 8 : -8 }} animate={ready ? { y: '0%', opacity: 1, rotate: 0 } : undefined}
            transition={{ type: 'spring', stiffness: 160, damping: 13, delay: i * 0.055 }}
            style={{ display: 'inline-block', fontSize: '31vw' }}>
            {c}
          </motion.span>
        ))}
      </motion.div>
    </section>
  );
}
