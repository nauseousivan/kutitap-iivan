import Nav from '@/components/Nav';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import JoinVisual from './JoinVisual';

export const metadata = { title: 'Join Kutitap Collective' };

export default async function Join({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const sp = await searchParams;
  const initial = sp.as === 'brand' ? 'brand' : sp.as === 'hello' ? 'hello' : sp.as === 'updates' ? 'updates' : 'streamer';
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 130 }}>
        <section className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 40, alignItems: 'start', paddingBottom: 96 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h1 className="display" style={{ fontSize: 'clamp(60px, 8vw, 120px)' }}>Let&apos;s make something shine.</h1>
            <p className="lead" style={{ fontWeight: 500 }}>Streamers, brands, parents and press: tell us who you are and we&apos;ll get back to you. You don&apos;t need a big following to apply.</p>
            <JoinVisual />
          </div>
          <ContactForm initial={initial} />
        </section>
      </main>
      <Footer />
    </>
  );
}
