import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import { join } from 'path';

export const ogSize = { width: 1200, height: 630 };

/** The share card shown when a Kutitap link is pasted into Facebook, Messenger, X or a chat app. */
export async function ogCard({ title, subtitle, photo = 'home', tag }: { title: string; subtitle: string; photo?: string; tag?: string }) {
  const dir = join(process.cwd(), 'lib/og');
  const [b800, b500, img] = await Promise.all([readFile(join(dir, 'bricolage-800.woff')), readFile(join(dir, 'bricolage-500.woff')),
    readFile(join(dir, `${photo}.jpg`)).catch(() => readFile(join(dir, 'home.jpg')))]);
  const src = `data:image/jpeg;base64,${img.toString('base64')}`;
  const star = 'M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z';
  const size = title.length > 22 ? 84 : title.length > 14 ? 104 : 124;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#FFC21A', padding: 64, fontFamily: 'Bricolage', color: '#000', position: 'relative' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 640 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 40, fontWeight: 800, letterSpacing: -1.5 }}>
            kutitap<svg width="30" height="30" viewBox="0 0 24 24"><path d={star} fill="#000" /></svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {tag && <div style={{ display: 'flex' }}><span style={{ background: '#000', color: '#FFC21A', padding: '10px 22px', borderRadius: 999, fontSize: 28, fontWeight: 800 }}>{tag}</span></div>}
            <div style={{ fontSize: size, fontWeight: 800, lineHeight: 0.92, letterSpacing: -size * 0.045 }}>{title}</div>
            <div style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.25, maxWidth: 600 }}>{subtitle}</div>
          </div>
        </div>
        <div style={{ position: 'absolute', right: 70, top: 56, display: 'flex', transform: 'rotate(5deg)', border: '12px solid #fff', borderRadius: 30, boxShadow: '0 24px 50px rgba(0,0,0,.28)', overflow: 'hidden' }}>
          <img src={src} width={420} height={480} style={{ objectFit: 'cover' }} />
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: 'Bricolage', data: b800, weight: 800, style: 'normal' }, { name: 'Bricolage', data: b500, weight: 500, style: 'normal' }] },
  );
}
