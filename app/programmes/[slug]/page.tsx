import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ProgrammePage from '@/components/ProgrammePage';
import { loadSite } from '@/lib/db';
import { details } from '@/lib/details';
import { seedProgrammes } from '@/lib/data';

export const revalidate = 30;
export function generateStaticParams() { return seedProgrammes.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = seedProgrammes.find((x) => x.slug === slug);
  return { title: p ? `${p.name} · Kutitap Collective` : 'Kutitap Collective' };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { programmes } = await loadSite();
  const p = programmes.find((x) => x.slug === slug);
  if (!p) notFound();
  const d = details[slug] ?? { status: 'coming-soon' as const, hero: p.image_url, blocks: [{ type: 'placeholder' as const, title: 'Coming soon on this page', items: ['What it is', 'Who it is for', 'How to join'] }] };
  return (<><Nav /><ProgrammePage p={p} d={d} others={programmes.filter((x) => x.slug !== slug)} /><Footer /></>);
}
