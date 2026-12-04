import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { loadTournament } from '@/lib/tournament';
import RegisterForm from './RegisterForm';

export const revalidate = 30;
export const metadata = { title: 'Register your team · Lakas ng Lima · Kutitap Collective' };

export default async function Register() {
  const { t } = await loadTournament();
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 130, paddingBottom: 110 }}>
        <div className="wrap" style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <Link href="/lakas-ng-lima" style={{ fontWeight: 700, alignSelf: 'flex-start' }}>Lakas ng Lima</Link>
          <h1 className="display" style={{ fontSize: 'clamp(56px, 8vw, 110px)' }}>Register your team</h1>
          {t.status === 'open' ? (
            <>
              <p className="lead" style={{ fontWeight: 500 }}>The team leader fills this in once for the whole team. It takes about five minutes. Have everyone’s ML User ID, Server ID and Kumu username ready.</p>
              <RegisterForm maxTeams={t.max_teams} />
            </>
          ) : (
            <div className="card" style={{ padding: 30, boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>{t.status === 'upcoming' ? 'Registration opens soon' : 'Registration is closed'}</h2>
              <p className="lead">Follow House of GTK on Facebook and Kumu to hear when the next season opens.</p>
              <a href="https://www.facebook.com/houseofGTK" target="_blank" rel="noreferrer" className="btn btn-dark" style={{ alignSelf: 'flex-start' }}>Follow House of GTK</a>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
