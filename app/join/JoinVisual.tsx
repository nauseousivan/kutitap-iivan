'use client';
import { motion } from 'motion/react';
const pics = ['/img/team-0.jpg', '/img/hl-22-t1.jpg', '/img/team-3.jpg'];
export default function JoinVisual() {
  return (
    <div style={{ position: 'relative', height: 360, marginTop: 10 }} aria-hidden="true">
      {pics.map((p, i) => (
        <motion.img key={p} src={p} alt="" initial={{ opacity: 0, y: 40, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: [-8, 3, -2][i] }}
          transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 140, damping: 16 }} whileHover={{ rotate: 0, scale: 1.04, zIndex: 5 }}
          style={{ position: 'absolute', left: `${i * 26}%`, top: i === 1 ? 0 : 40, width: '46%', height: 300, objectFit: 'cover', borderRadius: 26, boxShadow: '0 24px 48px rgba(18,18,40,.2)', border: '5px solid #fff' }} />
      ))}
    </div>
  );
}
