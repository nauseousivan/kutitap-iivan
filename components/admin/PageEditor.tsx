'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/db';
import { details, type Block, type Detail } from '@/lib/details';
import { seedProgrammes } from '@/lib/data';
import { fallbackDetail } from '@/lib/pages';
import ImageField from './ImageField';

const BLOCK_TYPES: { type: Block['type']; label: string; hint: string }[] = [
  { type: 'cards', label: 'Cards', hint: 'A grid of short cards, each with a title and text.' },
  { type: 'steps', label: 'Steps', hint: 'Numbered steps or an agenda, in order.' },
  { type: 'gallery', label: 'Photo gallery', hint: 'A grid of photos.' },
  { type: 'people', label: 'People', hint: 'Names and roles, with optional photos.' },
  { type: 'prizes', label: 'Prizes', hint: 'Places and amounts.' },
  { type: 'placeholder', label: 'Coming soon', hint: 'Grey placeholder cards for sections not ready yet.' },
  { type: 'signup', label: 'Sign-up form', hint: 'Open stage or volunteer sign-up, saved to the admin.' },
];
const typeLabel = (t: Block['type']) => BLOCK_TYPES.find((b) => b.type === t)?.label ?? t;

function newBlock(type: Block['type']): Block {
  switch (type) {
    case 'cards': return { type, title: 'New section', cols: 3, items: [{ title: 'Title', text: 'Text' }] };
    case 'steps': return { type, title: 'New steps', items: [{ title: 'Step', text: 'What happens' }] };
    case 'gallery': return { type, title: 'Photos', images: [] };
    case 'people': return { type, title: 'People', items: [{ name: 'Name', role: 'Role' }], images: [] };
    case 'prizes': return { type, title: 'Prizes', items: [{ place: 'Champion', amount: '₱0', note: '' }] };
    case 'placeholder': return { type, title: 'Coming soon on this page', items: ['Section name'] };
    case 'signup': return { type, form: 'volunteer', title: 'Volunteer with us', intro: '', open: true };
  }
}

const inputS: React.CSSProperties = { minHeight: 44 };
function Txt({ label, value, onChange, area, wide }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; wide?: boolean }) {
  return <label className="field" style={{ gridColumn: wide || area ? '1 / -1' : undefined }}>{label}
    {area ? <textarea className="input" value={value} onChange={(e) => onChange(e.target.value)} style={{ minHeight: 80 }} /> : <input className="input" style={inputS} value={value} onChange={(e) => onChange(e.target.value)} />}</label>;
}

/** A list of small rows (cards, steps, people…) with add / remove / move. */
function Rows<T>({ rows, onChange, make, render, addLabel }: { rows: T[]; onChange: (r: T[]) => void; make: () => T; render: (r: T, set: (r: T) => void) => React.ReactNode; addLabel: string }) {
  const move = (i: number, d: number) => { const n = [...rows]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, gridColumn: '1 / -1' }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: 10, borderRadius: 14, background: 'rgba(0,0,0,.04)' }}>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>{render(r, (x) => onChange(rows.map((y, k) => k === i ? x : y)))}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <button type="button" className="btn btn-light" style={{ minHeight: 30, padding: '0 10px', fontSize: 13 }} aria-label="Move up" onClick={() => move(i, -1)}>Up</button>
            <button type="button" className="btn btn-light" style={{ minHeight: 30, padding: '0 10px', fontSize: 13 }} aria-label="Move down" onClick={() => move(i, 1)}>Down</button>
            <button type="button" className="btn btn-light" style={{ minHeight: 30, padding: '0 10px', fontSize: 13, color: '#B0135F' }} onClick={() => onChange(rows.filter((_, k) => k !== i))}>Remove</button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-light" style={{ alignSelf: 'flex-start', minHeight: 38, fontSize: 14 }} onClick={() => onChange([...rows, make()])}>{addLabel}</button>
    </div>
  );
}

function BlockFields({ b, set }: { b: Block; set: (b: Block) => void }) {
  const common = <><Txt label="Section title" value={b.title} onChange={(v) => set({ ...b, title: v })} />
    {'intro' in b || b.type !== 'placeholder' ? <Txt label="Intro text (optional)" area value={(b as { intro?: string }).intro ?? ''} onChange={(v) => set({ ...b, intro: v } as Block)} /> : null}</>;
  switch (b.type) {
    case 'cards': return <>{common}
      <label className="field">Cards per row<select className="input" style={inputS} value={b.cols ?? 3} onChange={(e) => set({ ...b, cols: Number(e.target.value) })}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      <Rows rows={b.items} onChange={(items) => set({ ...b, items })} make={() => ({ title: '', text: '' })} addLabel="Add card"
        render={(r, s) => <><Txt label="Title" value={r.title} onChange={(v) => s({ ...r, title: v })} /><Txt label="Text" area value={r.text} onChange={(v) => s({ ...r, text: v })} /></>} /></>;
    case 'steps': return <>{common}
      <Rows rows={b.items} onChange={(items) => set({ ...b, items })} make={() => ({ title: '', text: '' })} addLabel="Add step"
        render={(r, s) => <><Txt label="Title" value={r.title} onChange={(v) => s({ ...r, title: v })} /><Txt label="Text" area value={r.text} onChange={(v) => s({ ...r, text: v })} /></>} /></>;
    case 'gallery': return <>{common}
      <Rows rows={b.images} onChange={(images) => set({ ...b, images })} make={() => ''} addLabel="Add photo"
        render={(r, s) => <ImageField label="Photo" value={r} onChange={s} />} /></>;
    case 'people': return <>{common}
      <Rows rows={b.items} onChange={(items) => set({ ...b, items })} make={() => ({ name: '', role: '' })} addLabel="Add person"
        render={(r, s) => <><Txt label="Name" value={r.name} onChange={(v) => s({ ...r, name: v })} /><Txt label="Role" value={r.role} onChange={(v) => s({ ...r, role: v })} /></>} />
      <strong style={{ gridColumn: '1 / -1', fontSize: 14 }}>Photos (optional)</strong>
      <Rows rows={b.images ?? []} onChange={(images) => set({ ...b, images })} make={() => ''} addLabel="Add photo" render={(r, s) => <ImageField label="Photo" value={r} onChange={s} />} /></>;
    case 'prizes': return <>{common}
      <Rows rows={b.items} onChange={(items) => set({ ...b, items })} make={() => ({ place: '', amount: '', note: '' })} addLabel="Add prize"
        render={(r, s) => <><Txt label="Place" value={r.place} onChange={(v) => s({ ...r, place: v })} /><Txt label="Amount" value={r.amount} onChange={(v) => s({ ...r, amount: v })} /><Txt label="Note" value={r.note} onChange={(v) => s({ ...r, note: v })} /></>} /></>;
    case 'placeholder': return <><Txt label="Section title" value={b.title} onChange={(v) => set({ ...b, title: v })} />
      <Rows rows={b.items} onChange={(items) => set({ ...b, items })} make={() => ''} addLabel="Add placeholder" render={(r, s) => <Txt label="Will cover" value={r} onChange={s} />} /></>;
    case 'signup': return <>{common}
      <label className="field">Form<select className="input" style={inputS} value={b.form} onChange={(e) => set({ ...b, form: e.target.value as 'open_stage' | 'volunteer' })}><option value="open_stage">Open stage performers</option><option value="volunteer">Volunteers</option></select></label>
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600 }}><input type="checkbox" checked={b.open} onChange={(e) => set({ ...b, open: e.target.checked })} style={{ width: 20, height: 20 }} />Accepting sign-ups</label></>;
  }
}

export default function PageEditor() {
  const sb = supabase();
  const [slug, setSlug] = useState(seedProgrammes[0].slug);
  const [d, setD] = useState<Detail | null>(null);
  const [saved, setSaved] = useState(false), [dirty, setDirty] = useState(false), [msg, setMsg] = useState(''), [addType, setAddType] = useState<Block['type']>('cards');
  const prog = seedProgrammes.find((p) => p.slug === slug)!;
  const builtIn = useCallback(() => JSON.parse(JSON.stringify(details[slug] ?? fallbackDetail(prog.image_url))) as Detail, [slug, prog.image_url]);

  useEffect(() => {
    let off = false; setD(null); setDirty(false);
    (async () => {
      if (sb) { const { data } = await sb.from('programme_pages').select('data').eq('slug', slug).maybeSingle(); if (!off && data?.data) { setD(data.data as Detail); setSaved(true); return; } }
      if (!off) { setD(builtIn()); setSaved(false); }
    })();
    return () => { off = true; };
  }, [slug, sb, builtIn]);

  const up = (x: Detail) => { setD(x); setDirty(true); };
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };
  async function save() {
    if (!d) return;
    if (!sb) { flash('Saved in demo mode (not stored).'); setDirty(false); return; }
    const { error } = await sb.from('programme_pages').upsert({ slug, data: d, updated_at: new Date().toISOString() });
    if (error) return flash('Could not save: ' + error.message);
    setSaved(true); setDirty(false); flash('Saved. The page updates within a minute.');
  }
  async function reset() {
    if (!confirm('Go back to the original content for this page? Your edits to this page will be removed.')) return;
    if (sb) await sb.from('programme_pages').delete().eq('slug', slug);
    setD(builtIn()); setSaved(false); setDirty(false); flash('Back to the original content.');
  }
  const moveBlock = (i: number, k: number) => { if (!d) return; const b = [...d.blocks]; const j = i + k; if (j < 0 || j >= b.length) return; [b[i], b[j]] = [b[j], b[i]]; up({ ...d, blocks: b }); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: 18, display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap', position: 'sticky', top: 10, zIndex: 5 }}>
        <label className="field" style={{ minWidth: 240 }}>Programme page<select className="input" style={inputS} value={slug} onChange={(e) => { if (dirty && !confirm('You have unsaved changes. Leave this page anyway?')) return; setSlug(e.target.value); }}>
          {seedProgrammes.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
        <button className="btn btn-dark" style={{ minHeight: 44 }} onClick={save} disabled={!d}>{dirty ? 'Save changes' : 'No changes'}</button>
        <a className="btn btn-light" style={{ minHeight: 44 }} href={`/programmes/${slug}`} target="_blank" rel="noreferrer">View page</a>
        {saved && <button className="btn btn-light" style={{ minHeight: 44 }} onClick={reset}>Reset to original</button>}
        {msg && <span role="status" style={{ fontWeight: 600, fontSize: 14 }}>{msg}</span>}
        <span style={{ fontSize: 13, color: 'var(--muted)', flexBasis: '100%' }}>The name, tagline, description and card photo are in the Programmes tab. This edits everything inside the page.</span>
      </div>
      {!d ? <div className="card" style={{ padding: 24 }}>Loading…</div> : <>
        <div className="card" style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <strong style={{ gridColumn: '1 / -1', fontSize: 18 }}>Top of the page</strong>
          <label className="field">Status<select className="input" style={inputS} value={d.status} onChange={(e) => up({ ...d, status: e.target.value as Detail['status'] })}><option value="live">Live</option><option value="coming-soon">Coming soon (shows a badge and a “notify me” box)</option></select></label>
          <ImageField label="Big photo" value={d.hero} onChange={(v) => up({ ...d, hero: v })} />
          <strong style={{ gridColumn: '1 / -1', fontSize: 15 }}>Buttons</strong>
          <Rows rows={d.actions ?? []} onChange={(actions) => up({ ...d, actions })} make={() => ({ label: '', href: '' })} addLabel="Add button"
            render={(r, s) => <><Txt label="Button text" value={r.label} onChange={(v) => s({ ...r, label: v })} /><Txt label="Link (https://… or /page or #section)" value={r.href} onChange={(v) => s({ ...r, href: v })} /></>} />
          <strong style={{ gridColumn: '1 / -1', fontSize: 15 }}>Quick facts</strong>
          <Rows rows={d.stats ?? []} onChange={(stats) => up({ ...d, stats })} make={() => ({ label: '', value: '' })} addLabel="Add fact"
            render={(r, s) => <><Txt label="Label" value={r.label} onChange={(v) => s({ ...r, label: v })} /><Txt label="Value" value={r.value} onChange={(v) => s({ ...r, value: v })} /></>} />
        </div>
        {d.blocks.map((b, i) => (
          <div key={i} className="card" style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'var(--sun)' }}>{typeLabel(b.type)}</span>
              <strong style={{ fontSize: 18 }}>{b.title || 'Untitled section'}</strong>
              <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                <button className="btn btn-light" style={{ minHeight: 34, fontSize: 13 }} onClick={() => moveBlock(i, -1)} disabled={i === 0}>Move up</button>
                <button className="btn btn-light" style={{ minHeight: 34, fontSize: 13 }} onClick={() => moveBlock(i, 1)} disabled={i === d.blocks.length - 1}>Move down</button>
                <button className="btn btn-light" style={{ minHeight: 34, fontSize: 13, color: '#B0135F' }} onClick={() => confirm(`Remove the “${b.title}” section?`) && up({ ...d, blocks: d.blocks.filter((_, k) => k !== i) })}>Remove section</button>
              </span>
            </div>
            <BlockFields b={b} set={(nb) => up({ ...d, blocks: d.blocks.map((x, k) => k === i ? nb : x) })} />
          </div>
        ))}
        <div className="card" style={{ padding: 18, display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap' }}>
          <label className="field" style={{ minWidth: 240 }}>Add a section<select className="input" style={inputS} value={addType} onChange={(e) => setAddType(e.target.value as Block['type'])}>
            {BLOCK_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}: {t.hint}</option>)}</select></label>
          <button className="btn btn-dark" style={{ minHeight: 44 }} onClick={() => up({ ...d, blocks: [...d.blocks, newBlock(addType)] })}>Add section</button>
        </div>
      </>}
    </div>
  );
}
