import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Antonio, Cinzel, JetBrains_Mono, Manrope, Montserrat } from 'next/font/google';
import TopProgressBar from '@/components/TopProgressBar';
import DeferredAnalytics from '@/components/DeferredAnalytics';
import { getSettings } from '@/lib/data';
import { SITE_URL, siteGraphSchema } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';

const antonio = Antonio({
  subsets: ['latin'],
  variable: '--font-cond-nf',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display-nf',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-tech-nf',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-body-nf',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  style: ['normal'],
  variable: '--font-montserrat-nf',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#28245F',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();

  const siteName = settings.site_name || 'Dream Cyber Security Pakistan';
  const metaTitle = settings.meta_title || `${siteName} | Cyber Defense & IT Solutions`;
  const metaDesc =
    settings.meta_description ||
    'Premier international-standard cybersecurity firm, bespoke software engineering, AI workflow automations, and training academy in Pakistan.';
  const metaKeywords =
    settings.meta_keywords ||
    'cybersecurity pakistan, penetration testing lahore, web development, AI automation, IT firm pakistan, SOC monitoring';
  const siteUrl =
    settings.site_url ||
    (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost')
      ? process.env.NEXT_PUBLIC_SITE_URL
      : 'https://www.dreamcybersecurity.pk');
  const googleVerification =
    settings.google_verification || 'pewPU0U99OKBT9gp2PI4t2h_uS--HT4ISi200Px3K9E';
  // Admin-set OG image wins; otherwise the branded cyber security poster (1254x1254)
  const ogImage = settings.og_image || '/images/services/cybersecurity-services.webp';
  const ogSize = settings.og_image ? { width: 1200, height: 630 } : { width: 1254, height: 1254 };

  const metadataBaseUrl = new URL(SITE_URL);

  return {
    metadataBase: metadataBaseUrl,
    alternates: {
      canonical: SITE_URL,
    },
    title: {
      default: metaTitle,
      template: `%s | ${siteName}`,
    },
    description: metaDesc,
    keywords: metaKeywords,
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/icon.png', type: 'image/png' },
      ],
      apple: [{ url: '/apple-icon.png' }],
    },
    verification: {
      google: googleVerification,
    },
    openGraph: {
      type: 'website',
      siteName: siteName,
      title: metaTitle,
      description: metaDesc,
      url: SITE_URL,
      locale: 'en_PK',
      images: ogImage ? [{ url: ogImage, ...ogSize, alt: siteName }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDesc,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  const gtmId = settings.gtm_id || 'GTM-N72RQZVG';
  const ga4Id = settings.ga4_id;

  return (
    <html
      lang="en-PK"
      className={`${antonio.variable} ${cinzel.variable} ${jetbrainsMono.variable} ${manrope.variable} ${montserrat.variable}`}
    >
      <head>
        {/* Favicons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />

        {/* Organization, LocalBusiness (Lahore) and WebSite schema for every page.
            The Search Console verification tag comes from metadata.verification above. */}
        <JsonLd data={siteGraphSchema(settings)} />
      </head>
      <body className="font-sans">
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        {children}

        {/* Analytics deferred until first interaction or post-TTI idle window */}
        <DeferredAnalytics gtmId={gtmId} ga4Id={ga4Id} />
      </body>
    </html>
  );
}
