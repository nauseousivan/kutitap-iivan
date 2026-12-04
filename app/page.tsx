import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import { About, Events, Moments, Programmes, Reveal, Services, Sheet } from '@/components/Sections';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import Intro from '@/components/Intro';
import Announce from '@/components/Announce';
import { loadTournament } from '@/lib/tournament';
import { loadSite } from '@/lib/db';

export const revalidate = 30;

export default async function Home() {
  const [{ home, programmes, events, talent }, lnl] = await Promise.all([loadSite(), loadTournament()]);
  return (
    <>
      <Intro />
      <Nav />
      <main>
        <Hero home={home} />
        {lnl.t.status !== 'closed' && (
          <Announce href="/lakas-ng-lima" cta={lnl.t.status === 'open' ? 'Register your team' : 'See what’s coming'}
            items={lnl.t.status === 'open' ? ['Lakas ng Lima registration is open', 'Mobile Legends, teams of five', 'Champions take ₱3,000'] : ['Lakas ng Lima is coming back', 'Mobile Legends, teams of five', 'Champions take ₱3,000']} />
        )}
        <About home={home} names={programmes.map((p) => p.name)} />
        <Services />
        <Programmes items={programmes} />
        <Moments />
        <Events items={events} talent={talent} />
        <Sheet tone="ink" id="join" label="Join Kutitap" z={7}>
          <div className="wrap section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 'clamp(40px, 6vw, 90px)', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
              <Reveal><h2 className="display" style={{ fontSize: 'clamp(64px, 10vw, 150px)', color: 'var(--sun)' }}>Your turn to shine.</h2></Reveal>
              <Reveal delay={.05}><p className="lead" style={{ color: 'rgba(255,255,255,.78)' }}>{home.next_text}</p></Reveal>
            </div>
            <Reveal delay={.1}><ContactForm compact /></Reveal>
          </div>
        </Sheet>
      </main>
      <Footer />
    </>
  );
}
