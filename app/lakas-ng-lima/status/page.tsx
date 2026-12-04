import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import StatusCheck from './StatusCheck';

export const metadata = { title: 'Check your registration · Lakas ng Lima · Kutitap Collective', robots: { index: false } };

export default async function Status({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 130, paddingBottom: 110 }}>
        <div className="wrap" style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Link href="/lakas-ng-lima" style={{ fontWeight: 700, alignSelf: 'flex-start' }}>Lakas ng Lima</Link>
          <h1 className="display" style={{ fontSize: 'clamp(52px, 7.5vw, 100px)' }}>Check your registration</h1>
          <p className="lead" style={{ fontWeight: 500 }}>Enter the reference code you got when you registered, and the team leader’s email.</p>
          <StatusCheck initialRef={(ref ?? '').toUpperCase().slice(0, 12)} />
        </div>
      </main>
      <Footer />
    </>
  );
}
