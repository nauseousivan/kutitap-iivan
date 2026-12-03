import Nav, { Star } from '@/components/Nav';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import JoinVisual from './JoinVisual';

export const metadata = { title: 'Join Kutitap Collective' };

export default async function Join({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const sp = await searchParams;
  const initial = sp.as === 'brand' ? 'brand' : sp.as === 'hello' ? 'hello' : 'streamer';
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 110 }}>
        <section className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 40, alignItems: 'start', paddingBottom: 96 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <span className="eyebrow"><Star size={14} /> Join Kutitap</span>
            <h1 className="h1" style={{ fontSize: 'clamp(40px, 5vw, 64px)' }}>Let&apos;s make something shine.</h1>
            <p className="lead">Streamers, brands, parents and press: tell us who you are and we&apos;ll get back to you. You don&apos;t need a big following to apply.</p>
            <JoinVisual />
          </div>
          <ContactForm initial={initial} />
        </section>
      </main>
      <Footer />
    </>
  );
}
