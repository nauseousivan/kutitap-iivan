'use client';
import { motion, useReducedMotion } from 'motion/react';
import type { RefObject } from 'react';

type Props = {
  src: string; alt?: string; w: number | string; h: number | string; rotate?: number;
  drag?: boolean; bounds?: RefObject<HTMLElement | null>; style?: React.CSSProperties; delay?: number; color?: boolean; radius?: number; play?: boolean;
};

/** A photo printed like a sticker: black-and-yellow until you touch it, then full colour. */
export default function Sticker({ src, alt = '', w, h, rotate = 0, drag = false, bounds, style, delay = 0, color = false, radius, play }: Props) {
  const still = useReducedMotion();
  return (
    <motion.div
      className={'sticker' + (color ? ' color' : '')}
      initial={still ? false : { opacity: 0, scale: .6, rotate: rotate - 14, y: 40 }}
      animate={play === undefined ? undefined : play ? { opacity: 1, scale: 1, rotate, y: 0 } : undefined}
      whileInView={play === undefined ? { opacity: 1, scale: 1, rotate, y: 0 } : undefined}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 170, damping: 14, delay }}
      drag={drag}
      dragConstraints={bounds}
      dragElastic={0.18}
      dragTransition={{ power: 0.35, timeConstant: 260 }}
      whileHover={drag ? { scale: 1.05, rotate: rotate * 0.4, zIndex: 20 } : undefined}
      whileDrag={{ scale: 1.1, rotate: rotate * -0.6, zIndex: 30, boxShadow: '0 30px 60px rgba(0,0,0,.35)' }}
      style={{ width: w, height: h, cursor: drag ? 'grab' : undefined, touchAction: drag ? 'none' : undefined, borderRadius: radius, ...style }}
    >
      <img src={src} alt={alt} draggable={false} />
    </motion.div>
  );
}
