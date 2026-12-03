import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kutitap Collective · A home for creators who want to shine',
  description: 'Kutitap Collective trains live streamers and creators, manages their careers, runs events and supports them beyond the screen. Manila and London.',
  icons: { icon: '/img/kutitap-logo.png' },
  openGraph: { title: 'Kutitap Collective', description: 'A home for creators who want to shine.', images: ['/img/hl-group4.jpg'] },
};
export const viewport: Viewport = { themeColor: '#F4F4F7' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
