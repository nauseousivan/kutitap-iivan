'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';

/*
  The Kutitap intro.
  "Kutitap" is three beats: ku · ti · tap, like a star twinkling.
  The star blinks once per syllable, the word builds up beat by beat,
  and on "tap" the star bursts and floods the screen with yellow,
  which becomes the homepage behind it. Plays once per visit.
*/

const KEY = 'kt-intro-seen';
const EVENT = 'kutitap:ready';

/** True once the intro has finished (or was skipped). Use it to hold back entrance animations. */
export function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (document.documentElement.classList.contains('kt-seen') || (window as unknown as { __ktReady?: boolean }).__ktReady) { setDone(true); return; }
    const on = () => setDone(true);
    window.addEventListener(EVENT, on);
    const fallback = setTimeout(on, 4200);
    return () => { window.removeEventListener(EVENT, on); clearTimeout(fallback); };
  }, []);
  return done;
}

const beats = ['ku', 'ti', 'tap'];
const BEAT = 520; // ms between syllables

export default function Intro() {
  const [show, setShow] = useState(true);
  const [beat, setBeat] = useState(-1);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    const seen = document.documentElement.classList.contains('kt-seen');
    if (seen) { finish(false); return; }
    document.documentElement.style.overflow = 'hidden';
    const t = [
      setTimeout(() => setBeat(0), 380),
      setTimeout(() => setBeat(1), 380 + BEAT),
      setTimeout(() => setBeat(2), 380 + BEAT * 2),
      setTimeout(() => setBurst(true), 380 + BEAT * 2 + 360),
      setTimeout(() => finish(true), 380 + BEAT * 2 + 360 + 620),
    ];
    const skip = () => finish(true);
    window.addEventListener('keydown', skip);
    return () => { t.forEach(clearTimeout); window.removeEventListener('keydown', skip); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish(mark: boolean) {
    if (mark) { try { sessionStorage.setItem(KEY, '1'); } catch {} }
    document.documentElement.style.overflow = '';
    document.documentElement.classList.add('kt-seen');
    (window as unknown as { __ktReady?: boolean }).__ktReady = true;
    window.dispatchEvent(new Event(EVENT));
    setShow(false);
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="kt-intro" aria-hidden="true" onClick={() => finish(true)}
          exit={{ opacity: 0, transition: { duration: .25 } }}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden' }}>

          {/* faint background stars that wake up with each beat */}
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.span key={i} initial={{ opacity: 0, scale: 0 }}
              animate={beat >= i % 3 ? { opacity: [0, .9, .35], scale: [0, 1.2, 1] } : {}}
              transition={{ duration: .6, delay: (i * 0.037) % 0.3 }}
              style={{ position: 'absolute', left: `${(i * 37 + 11) % 92 + 4}%`, top: `${(i * 53 + 7) % 84 + 8}%`, width: 6, height: 6 }}>
              <svg width="6" height="6" viewBox="0 0 24 24"><path fill="#FFC21A" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" /></svg>
            </motion.span>
          ))}

          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
            {/* the star: blinks on every syllable, bursts on "tap" */}
            <motion.div
              key={beat}
              initial={{ scale: beat < 0 ? 0 : 0.55, rotate: 0 }}
              animate={beat < 0 ? { scale: 0.35 } : { scale: [0.55, 1.35, 1], rotate: [0, 45, 90] }}
              transition={{ duration: .42, ease: [0.2, 1.6, 0.4, 1] }}
              style={{ width: 'clamp(70px, 9vw, 110px)', height: 'clamp(70px, 9vw, 110px)', filter: 'drop-shadow(0 0 28px rgba(255,194,26,.75))' }}>
              <svg width="100%" height="100%" viewBox="0 0 24 24"><path fill="#FFC21A" d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" /></svg>
            </motion.div>

            {/* the word, one syllable per beat */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.06em', fontWeight: 800, fontStretch: '75%', letterSpacing: '-0.04em', fontSize: 'clamp(56px, 11vw, 150px)', lineHeight: 1, color: '#FFC21A' }}>
              {beats.map((b, i) => (
                <motion.span key={b} initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
                  animate={beat >= i ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
                  transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
                  {b}
                  {i < 2 && <motion.span animate={beat >= i ? { opacity: [0, 1] } : {}} style={{ opacity: 0, padding: '0 .04em', color: 'rgba(255,194,26,.45)' }}>·</motion.span>}
                </motion.span>
              ))}
            </div>
          </div>

          {/* the flood of light */}
          <motion.div initial={{ clipPath: 'circle(0% at 50% 42%)' }} animate={burst ? { clipPath: 'circle(150% at 50% 42%)' } : {}}
            transition={{ duration: .62, ease: [0.7, 0, 0.2, 1] }}
            style={{ position: 'absolute', inset: 0, background: '#FFC21A' }} />

          <span style={{ position: 'absolute', bottom: 28, fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.4)' }}>Tap to skip</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
