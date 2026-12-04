import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://kutitap-iivan.vercel.app')),
  title: 'Kutitap Collective · A home for creators who want to shine',
  description: 'Kutitap Collective trains live streamers and creators, manages their careers, runs events and supports them beyond the screen. Manila and London.',
  openGraph: { siteName: 'Kutitap Collective', type: 'website', locale: 'en_PH' },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#FFC21A' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('kt-intro-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('kt-seen')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
