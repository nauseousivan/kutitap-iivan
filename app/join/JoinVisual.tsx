'use client';
import { useRef } from 'react';
import Sticker from '@/components/Sticker';
const pics = [
  { src: '/img/st/face-1.jpg', l: '0%', t: 30, r: -8 }, { src: '/img/st/face-2.jpg', l: '30%', t: 0, r: 4 }, { src: '/img/st/face-3.jpg', l: '60%', t: 40, r: -3 },
];
export default function JoinVisual() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} style={{ position: 'relative', height: 300, marginTop: 10 }} aria-hidden="true">
      {pics.map((p, i) => (
        <div key={p.src} style={{ position: 'absolute', left: p.l, top: p.t }}>
          <Sticker src={p.src} w="clamp(120px, 13vw, 190px)" h="clamp(140px, 15vw, 220px)" rotate={p.r} drag bounds={box} delay={0.3 + i * 0.1} />
        </div>
      ))}
    </div>
  );
}
