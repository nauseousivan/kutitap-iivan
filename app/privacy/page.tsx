import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

export const metadata = { title: 'How we use your details · Kutitap Collective' };

const parts: { h: string; p: string[] }[] = [
  { h: 'What we collect', p: [
    'Only what you type into our forms: your email, and depending on the form your name, where you stream, a link to your channel, your company and your message.',
    'You never need an account to contact us.' ] },
  { h: 'Why we collect it', p: [
    'To reply to you, to review applications from streamers and creators, to talk to brands about partnerships, and, if you ask us to, to tell you when applications and programmes open.' ] },
  { h: 'Who sees it', p: [
    'Only the Kutitap Collective team, through a private admin inbox that needs a staff login. We do not sell your details or share them with advertisers.' ] },
  { h: 'How long we keep it', p: [
    'Messages and applications are kept while we are talking to you, and deleted once they are no longer needed. If you joined the updates list, we keep your email until you ask us to remove it.' ] },
  { h: 'If you are under 18', p: [
    'Please ask a parent or guardian before you apply. Parents and guardians are welcome to contact us on your behalf.' ] },
  { h: 'Your choices', p: [
    'Email hello@kutitap.org to see the details we hold about you, correct them, or have them deleted. We will reply within 30 days.' ] },
];

export default function Privacy() {
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 140, paddingBottom: 100, background: 'var(--paper)' }}>
        <div className="wrap" style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 36 }}>
          <h1 className="display" style={{ fontSize: 'clamp(52px, 7vw, 96px)' }}>How we use your details</h1>
          <p className="lead" style={{ fontWeight: 500 }}>Kutitap Collective Limited is registered in the Philippines (SEC) and in England and Wales (no. 15636941). This page explains what happens when you send us a form.</p>
          {parts.map((s) => (
            <section key={s.h} style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '2px solid #000', paddingTop: 20 }}>
              <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800, fontStretch: '82%', letterSpacing: '-0.02em' }}>{s.h}</h2>
              {s.p.map((t) => <p key={t} className="lead" style={{ fontSize: 18 }}>{t}</p>)}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
