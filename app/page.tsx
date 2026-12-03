import Nav, { Star } from '@/components/Nav';
import Hero from '@/components/Hero';
import { About, Events, Moments, Programmes, Reveal, Services, TalentRow } from '@/components/Sections';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import { loadSite } from '@/lib/db';

export const revalidate = 30;

export default async function Home() {
  const { home, programmes, events, talent } = await loadSite();
  return (
    <>
      <Nav />
      <main>
        <Hero home={home} />
        <About home={home} names={programmes.map((p) => p.name)} />
        <Programmes items={programmes} />
        <Services />
        <Moments />
        <Events items={events} />
        <TalentRow items={talent} />
        <section id="next" className="section">
          <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: 48, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 110 }}>
              <Reveal><span className="eyebrow"><Star size={14} /> {home.next_title}</span></Reveal>
              <Reveal delay={.05}><h2 className="h2">Your digital dreams, with a team behind them.</h2></Reveal>
              <Reveal delay={.1}><p className="lead">{home.next_text}</p></Reveal>
            </div>
            <Reveal delay={.1}><ContactForm compact /></Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
