import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ProgrammePage from '@/components/ProgrammePage';
import { loadSite } from '@/lib/db';
import { loadDetail } from '@/lib/pages';
import { seedProgrammes } from '@/lib/data';

export const revalidate = 30;
export function generateStaticParams() { return seedProgrammes.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = seedProgrammes.find((x) => x.slug === slug);
  if (!p) return { title: 'Kutitap Collective' };
  return { title: `${p.name} · Kutitap Collective`, description: `${p.tagline} ${p.description}`.slice(0, 200), openGraph: { title: `${p.name} · Kutitap Collective`, description: p.tagline } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { programmes } = await loadSite();
  const p = programmes.find((x) => x.slug === slug);
  if (!p) notFound();
  const d = await loadDetail(slug, p.image_url);
  return (<><Nav /><ProgrammePage p={p} d={d} others={programmes.filter((x) => x.slug !== slug)} /><Footer /></>);
}
