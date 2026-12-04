import { ogCard, ogSize } from '@/lib/og/card';
import { seedProgrammes } from '@/lib/data';
export const size = ogSize; export const contentType = 'image/png'; export const alt = 'A Kutitap Collective programme';
export function generateStaticParams() { return seedProgrammes.map((p) => ({ slug: p.slug })); }
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = seedProgrammes.find((x) => x.slug === slug);
  return ogCard({ title: p?.name ?? 'Kutitap Collective', subtitle: p?.tagline ?? 'A home for creators who want to shine.', photo: slug, tag: p?.kind });
}
