import type { Metadata } from 'next';
import { Inter, Noto_Sans_Sinhala, Noto_Sans_Tamil } from 'next/font/google';
import '@/styles/globals.css';
import { AuthProvider } from '@/components/auth-provider';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { APP_URL } from '@/lib/api';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sinhala',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-tamil',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'BodiFind — Boarding Rooms, Hostels & Annexes in Sri Lanka',
    template: '%s | BodiFind',
  },
  description:
    'Discover moderated boarding rooms, student hostels, working-person hostels, annexes, and rental rooms across Sri Lanka with transparent pricing in LKR.',
  openGraph: {
    type: 'website',
    siteName: 'BodiFind',
    title: 'BodiFind — Sri Lankan Boarding & Accommodation Marketplace',
    description:
      'Find boarding places, annexes, hostels, and rooms across Colombo, Kelaniya, Nugegoda, Kandy, Galle, and more.',
    locale: 'en_LK',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSinhala.variable} ${notoTamil.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
