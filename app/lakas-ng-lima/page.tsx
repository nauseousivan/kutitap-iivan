import Link from 'next/link';
import Nav, { Star } from '@/components/Nav';
import Footer from '@/components/Footer';
import { Reveal, Sheet } from '@/components/Sections';
import Sticker from '@/components/Sticker';
import { loadTournament } from '@/lib/tournament';
import SubNav from './SubNav';

export const revalidate = 30;
export const metadata = { title: 'Lakas ng Lima · Mobile Legends tournament · Kutitap Collective', description: 'A Mobile Legends: Bang Bang tournament for teams of five, hosted by House of GTK. Register your team, read the rules and see the prizes.' };

const rules = [
  { t: 'Mango Level 3', d: 'Every player needs a Kumu account at Mango Level 3 or higher. Exemptions: players invited by the organisers (IO) and players approved for special circumstances (SC). To ask for an exemption, or for help reaching Mango Level 3, message HouseofGTK on Facebook Messenger.' },
  { t: 'Follow the hosts', d: 'Follow gianpaolo_ and gtk. on Kumu, and HouseofGTK on Instagram and Facebook.' },
  { t: 'No chat, no trash talk', d: 'The in-game chat is not allowed. Any trash talk by voice or chat during a match gets the team disqualified on the spot.' },
  { t: 'Lobby', d: 'Do not invite anyone into the lobby without the organiser’s permission.' },
  { t: 'Disputes', d: 'Raise any protest or dispute with TonyOrthie, who will look into it with a three-person committee. Their decision is final.' },
  { t: 'Prizes', d: 'Prizes are sent two days after the tournament ends, to the team leader’s account only. We only ask the winning team leaders for payout details.' },
];
const prizes = [
  { place: 'Champion', amount: '₱3,000', note: '₱600 for each player' },
  { place: '2nd place', amount: '₱1,500', note: '₱300 for each player' },
  { place: '3rd place', amount: '₱375', note: 'for the team' },
  { place: '4th place', amount: '₱350', note: 'for the team' },
];
const statusText = { open: 'Registration open', closed: 'Registration closed', upcoming: 'Opening soon' };

export default async function LakasNgLima() {
  const { t, fame, teams } = await loadTournament();
  const open = t.status === 'open';
  return (
    <>
      <Nav />
      <main>
        <section style={{ position: 'relative', overflow: 'hidden', paddingTop: 120, paddingBottom: 90 }}>
          <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', gap: 40, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 15, fontWeight: 700 }}>
                <Link href="/programmes/gtk" style={{ textDecoration: 'none', padding: '8px 16px', borderRadius: 999, boxShadow: 'inset 0 0 0 2px #000' }}>House of GTK</Link>
                <span style={{ padding: '8px 16px', borderRadius: 999, background: open ? '#000' : '#fff', color: open ? 'var(--sun)' : '#000' }}>{statusText[t.status]}</span>
              </div>
              <h1 className="display" style={{ fontSize: 'clamp(64px, 10vw, 150px)' }}>Lakas ng Lima</h1>
              <p style={{ margin: 0, fontSize: 'clamp(20px, 2vw, 26px)', fontWeight: 700 }}>A Mobile Legends: Bang Bang tournament for teams of five. Champions take ₱3,000.</p>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                {[['Season', t.season], ['Dates', t.dates_label || 'To be announced'], ['Slots', `${t.max_teams} teams`], ['Register by', t.deadline_label || 'Until slots are full']].map(([k, v]) => (
                  <div key={k} style={{ padding: '12px 16px', borderRadius: 18, background: '#fff' }}><dt style={{ fontSize: 13, fontWeight: 700 }}>{k}</dt><dd style={{ margin: 0, fontWeight: 800, fontSize: 18, letterSpacing: '-0.01em' }}>{v}</dd></div>
                ))}
              </dl>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {open ? <Link href="/lakas-ng-lima/register" className="btn btn-dark">Register your team</Link> : <a href="https://www.facebook.com/houseofGTK" target="_blank" rel="noreferrer" className="btn btn-dark">Follow for the next season</a>}
                <a href="#rules" className="btn btn-outline">Read the rules</a>
                <Link href="/lakas-ng-lima/status" className="btn btn-outline">Check your registration</Link>
              </div>
            </div>
            <div style={{ position: 'relative', height: 'clamp(320px, 38vw, 500px)' }} aria-hidden="true">
              <div style={{ position: 'absolute', right: '4%', top: 0 }}><Sticker src="/img/st/game.jpg" w="clamp(230px, 26vw, 360px)" h="clamp(170px, 19vw, 260px)" rotate={4} /></div>
              <div style={{ position: 'absolute', left: '2%', bottom: '4%' }}><Sticker src="/img/st/stream.jpg" w="clamp(150px, 15vw, 210px)" h="clamp(190px, 19vw, 260px)" rotate={-7} delay={.15} /></div>
              <div style={{ position: 'absolute', left: '44%', bottom: 0 }}><Sticker src="/img/gtk-logo.png" w="clamp(110px, 11vw, 150px)" h="clamp(110px, 11vw, 150px)" rotate={9} delay={.3} radius={999} /></div>
            </div>
          </div>
        </section>

        <Sheet tone="paper" z={2}>
          <SubNav />
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 100, padding: '50px 0 120px' }}>
            <section id="how" style={{ scrollMarginTop: 140 }}>
              <Reveal><h2 className="h2" style={{ fontSize: 'clamp(40px, 5vw, 72px)', marginBottom: 28 }}>How to join</h2></Reveal>
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: 14 }}>
                {[
                  ['Build your five', 'Get five players and a team name. You can add one substitute.'],
                  ['Follow the hosts', 'Every player follows gianpaolo_ and gtk. on Kumu, and HouseofGTK on Instagram and Facebook.'],
                  ['Captain registers', 'The team leader registers the whole team here, once. You will need everyone’s ML User ID, Server ID and Kumu username.'],
                  ['Get confirmed', 'You get a reference code straight away. The organisers check your team and message the leader to confirm your slot.'],
                ].map(([h, d], i) => (
                  <li key={h}><Reveal delay={i * .06}><div className="card" style={{ padding: 22, height: '100%', display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'none' }}>
                    <span style={{ width: 40, height: 40, borderRadius: 12, background: '#000', color: 'var(--sun)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{i + 1}</span>
                    <strong style={{ fontSize: 20, fontWeight: 800 }}>{h}</strong><span style={{ color: 'var(--muted)', lineHeight: 1.55 }}>{d}</span></div></Reveal></li>
                ))}
              </ol>
            </section>

            <section id="rules" style={{ scrollMarginTop: 140 }}>
              <Reveal><h2 className="h2" style={{ fontSize: 'clamp(40px, 5vw, 72px)', marginBottom: 10 }}>Rules</h2></Reveal>
              <Reveal delay={.04}><p className="lead" style={{ marginBottom: 26 }}>The team leader confirms the whole team accepts these when registering. The organisers have the final say.</p></Reveal>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {rules.map((r) => (
                  <li key={r.t} style={{ borderTop: '2px solid #000', padding: '20px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 }}>
                    <strong style={{ fontSize: 24, fontWeight: 800, fontStretch: '82%', letterSpacing: '-0.02em' }}>{r.t}</strong>
                    <span style={{ fontSize: 17, lineHeight: 1.55, gridColumn: 'span 2' }}>{r.d}</span>
                  </li>
                ))}
              </ul>
              {t.format && <p className="lead" style={{ marginTop: 20 }}><strong>Format:</strong> {t.format}</p>}
            </section>

            <section id="prizes" style={{ scrollMarginTop: 140 }}>
              <Reveal><h2 className="h2" style={{ fontSize: 'clamp(40px, 5vw, 72px)', marginBottom: 28 }}>Prizes</h2></Reveal>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 14 }}>
                {prizes.map((p, i) => (
                  <Reveal key={p.place} delay={i * .06}><div style={{ padding: 24, borderRadius: 26, background: i === 0 ? '#000' : '#fff', color: i === 0 ? 'var(--sun)' : '#000', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontWeight: 700 }}>{p.place}</span>
                    <strong className="display" style={{ fontSize: 'clamp(48px, 5vw, 72px)' }}>{p.amount}</strong>
                    <span style={{ opacity: .75 }}>{p.note}</span></div></Reveal>
                ))}
              </div>
            </section>

            <section id="teams" style={{ scrollMarginTop: 140 }}>
              <Reveal><h2 className="h2" style={{ fontSize: 'clamp(40px, 5vw, 72px)', marginBottom: 20 }}>Confirmed teams</h2></Reveal>
              {teams.length ? (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {teams.map((n, i) => <span key={n} style={{ padding: '12px 20px', borderRadius: 999, background: 'var(--sun)', fontWeight: 800, fontSize: 18, rotate: `${[-2, 1.5, -1, 2][i % 4]}deg` }}>{n}</span>)}
                </div>
              ) : <p className="lead">No teams confirmed yet. {open ? 'Register now and yours could be the first.' : ''}</p>}
            </section>

            <section id="fame" style={{ scrollMarginTop: 140 }}>
              <Reveal><h2 className="h2" style={{ fontSize: 'clamp(40px, 5vw, 72px)', marginBottom: 20 }}>Hall of Fame</h2></Reveal>
              {fame.length ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
                  {fame.map((f) => (
                    <div key={f.id} className="card" style={{ padding: 22, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}><Star size={16} />{f.place} · {f.season}</span>
                      <strong style={{ fontSize: 28, fontWeight: 800, fontStretch: '82%', letterSpacing: '-0.02em' }}>{f.team_name}</strong>
                      {f.players && <span style={{ color: 'var(--muted)' }}>{f.players}</span>}
                    </div>
                  ))}
                </div>
              ) : <p className="lead">Past champions will be listed here.</p>}
            </section>

            <section id="help" style={{ scrollMarginTop: 140, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 30, alignItems: 'start' }}>
              <div>
                <h2 className="h2" style={{ fontSize: 'clamp(36px, 4vw, 56px)', marginBottom: 12 }}>Questions?</h2>
                <p className="lead">Ask on a live stream, or message House of GTK on Facebook Messenger.</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[['kumu.live/gtk.', 'https://kumu.live/gtk.'], ['kumu.live/mdrc106', 'https://kumu.live/mdrc106'], ['kumu.live/tony_', 'https://kumu.live/tony_'], ['Messenger: HouseofGTK', 'https://m.me/HouseofGTK']].map(([l, h]) => (
                  <a key={h} href={h} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ minHeight: 46 }}>{l}</a>
                ))}
              </div>
            </section>
          </div>
        </Sheet>

        <Sheet tone="ink" z={3}>
          <div className="wrap" style={{ padding: '90px 0 70px', display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
            <h2 className="display" style={{ fontSize: 'clamp(56px, 9vw, 130px)', color: 'var(--sun)' }}>{open ? 'Got your five?' : 'See you next season.'}</h2>
            <p className="lead" style={{ color: 'rgba(255,255,255,.78)' }}>{open ? 'Registration takes about five minutes. Have everyone’s ML User ID, Server ID and Kumu username ready.' : 'Registration is closed right now. Follow House of GTK to hear when the next season opens.'}</p>
            {open ? <Link href="/lakas-ng-lima/register" className="btn btn-sun">Register your team</Link> : <a href="https://www.facebook.com/houseofGTK" target="_blank" rel="noreferrer" className="btn btn-sun">Follow House of GTK</a>}
          </div>
        </Sheet>
      </main>
      <Footer />
    </>
  );
}
