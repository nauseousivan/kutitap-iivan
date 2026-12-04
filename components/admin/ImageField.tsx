'use client';
import { useState } from 'react';
import { supabase } from '@/lib/db';

export const SITE_IMAGES = ['/img/st/face-1.jpg', '/img/st/face-2.jpg', '/img/st/face-3.jpg', '/img/st/face-4.jpg', '/img/st/group.jpg', '/img/st/party.jpg', '/img/st/crowd.jpg', '/img/st/night.jpg',
  '/img/st/dinner.jpg', '/img/st/friends.jpg', '/img/st/guitar.jpg', '/img/st/portrait.jpg', '/img/st/stream.jpg', '/img/st/game.jpg', '/img/st/cap.jpg', '/img/st/cap-2.jpg', '/img/st/table.jpg',
  '/img/hl-22.jpg', '/img/hl-group4.jpg', '/img/team-0.jpg', '/img/team-1.jpg', '/img/team-2.jpg', '/img/team-3.jpg', '/img/sp-1.jpg', '/img/sp-2.jpg', '/img/livestreaming.jpg', '/img/mlbb.jpg', '/img/party.jpg', '/img/gtk-logo.png'];

/** Shrinks a phone photo before upload so pages stay fast: longest side 1600px, JPEG. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b || file), file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.86));
}

export default function ImageField({ label, value, onChange, wide = true }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [pick, setPick] = useState(false), [uploads, setUploads] = useState<string[]>([]);
  const sb = supabase();
  async function upload(f: File | undefined) {
    if (!f) return; if (!sb) { setErr('Uploads work once the site is connected to Supabase.'); return; }
    if (!f.type.startsWith('image/')) { setErr('Choose a photo (JPG, PNG, WebP or GIF).'); return; }
    setBusy(true); setErr('');
    try {
      const body = await shrink(f);
      const ext = body.type === 'image/png' ? 'png' : f.type === 'image/gif' ? 'gif' : f.type === 'image/webp' && body === f ? 'webp' : 'jpg';
      const path = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${f.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-').slice(0, 40).toLowerCase()}.${ext}`;
      const { error } = await sb.storage.from('site-images').upload(path, body, { contentType: body.type || f.type, cacheControl: '31536000' });
      if (error) throw error;
      onChange(sb.storage.from('site-images').getPublicUrl(path).data.publicUrl);
    } catch (e) { setErr('Upload failed: ' + (e as Error).message); } finally { setBusy(false); }
  }
  async function openPicker() {
    setPick(!pick);
    if (!pick && sb) {
      const { data: days } = await sb.storage.from('site-images').list('', { limit: 100, sortBy: { column: 'name', order: 'desc' } });
      const all: string[] = [];
      for (const d of (days ?? []).slice(0, 12)) {
        const { data } = await sb.storage.from('site-images').list(d.name, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
        (data ?? []).forEach((f) => all.push(sb.storage.from('site-images').getPublicUrl(`${d.name}/${f.name}`).data.publicUrl));
      }
      setUploads(all);
    }
  }
  return (
    <div className="field" style={{ gridColumn: wide ? '1 / -1' : undefined }}>
      <span>{label}</span>
      <span style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        {value ? <img src={value} alt="" style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', background: '#eee' }} /> : <span style={{ width: 64, height: 64, borderRadius: 12, background: 'rgba(0,0,0,.06)' }} />}
        <label className="btn btn-dark" style={{ minHeight: 42, fontSize: 14, cursor: busy ? 'wait' : 'pointer' }}>
          {busy ? 'Uploading…' : 'Upload photo'}<input type="file" accept="image/*" style={{ display: 'none' }} disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <button type="button" className="btn btn-light" style={{ minHeight: 42, fontSize: 14 }} onClick={openPicker}>{pick ? 'Close' : 'Choose existing'}</button>
      </span>
      {err && <span role="alert" style={{ color: '#9A0020', fontSize: 14 }}>{err}</span>}
      {pick && (
        <span style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: 8, maxHeight: 260, overflowY: 'auto', padding: 8, borderRadius: 14, background: '#fff' }}>
          {[...uploads, ...SITE_IMAGES].map((src) => (
            <button type="button" key={src} onClick={() => { onChange(src); setPick(false); }} aria-label="Use this photo"
              style={{ padding: 0, border: value === src ? '3px solid #000' : '3px solid transparent', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', background: '#eee', aspectRatio: '1' }}>
              <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </button>
          ))}
        </span>
      )}
    </div>
  );
}
