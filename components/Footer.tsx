import Link from 'next/link';
import { Logo } from './Nav';

export default function Footer() {
  return (
    <footer style={{ background: '#000', color: '#fff', padding: '40px 0 120px', position: 'relative', zIndex: 8 }}>
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 32, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 360 }}>
            <Logo light />
            <p style={{ margin: 0, color: 'rgba(255,255,255,.6)', lineHeight: 1.55 }}>Your guide and partner through the digital world. Manila and London.</p>
          </div>
          <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap', fontSize: 15 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontWeight: 600, color: 'rgba(255,255,255,.6)', fontSize: 13 }}>Explore</strong>
              <Link href="/#about">About</Link><Link href="/#programmes">Programmes</Link><Link href="/#events">Events</Link><Link href="/lakas-ng-lima">Lakas ng Lima</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontWeight: 600, color: 'rgba(255,255,255,.6)', fontSize: 13 }}>Get involved</strong>
              <Link href="/join">Apply as a streamer</Link><Link href="/join?as=brand">Work with us</Link><Link href="/join?as=hello">Contact</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontWeight: 600, color: 'rgba(255,255,255,.6)', fontSize: 13 }}>Elsewhere</strong>
              <a href="https://kumu.live/gtk." target="_blank" rel="noreferrer">Kumu</a><a href="https://shopee.ph/mothertony" target="_blank" rel="noreferrer">Mother Tony on Shopee</a><a href="https://izarconnect.com" target="_blank" rel="noreferrer">Izar Connect</a>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,.16)', paddingTop: 20, fontSize: 13, color: 'rgba(255,255,255,.6)' }}>
          <span>Kutitap Collective Limited · Registered in the Philippines (SEC) and in England and Wales, no. 15636941</span>
          <span>© 2026 · <Link href="/privacy">Privacy</Link> · <Link href="/admin">Admin</Link></span>
        </div>
      </div>
    </footer>
  );
}
