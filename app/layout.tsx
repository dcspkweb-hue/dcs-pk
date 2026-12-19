import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Cinzel, JetBrains_Mono, Manrope, Montserrat } from 'next/font/google';
import TopProgressBar from '@/components/TopProgressBar';
import DeferredAnalytics from '@/components/DeferredAnalytics';
import { getSettings } from '@/lib/data';
import { SITE_URL, getCanonicalUrl } from '@/lib/seo';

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
  const ogImage = settings.og_image || '/icon.png';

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
    other: {
      'google-site-verification': googleVerification,
    },
    openGraph: {
      type: 'website',
      siteName: siteName,
      title: metaTitle,
      description: metaDesc,
      locale: 'en_US',
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: siteName }] : undefined,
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

  const siteName = settings.site_name || 'Dream Cyber Security Pakistan';
  const siteUrl = settings.site_url || 'https://www.dreamcybersecurity.pk';
  const googleVerification =
    settings.google_verification || 'pewPU0U99OKBT9gp2PI4t2h_uS--HT4ISi200Px3K9E';
  const gtmId = settings.gtm_id || 'GTM-N72RQZVG';
  const ga4Id = settings.ga4_id;

  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${jetbrainsMono.variable} ${manrope.variable} ${montserrat.variable}`}
    >
      <head>
        {/* Favicons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />

        {/* Google Search Console verification meta tag */}
        <meta
          name="google-site-verification"
          content={googleVerification}
        />

        {/* Dynamic Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: siteName,
              url: siteUrl,
              description:
                settings.meta_description ||
                'International-standard cyber defense, custom software engineering, AI workflow automations, and enterprise technology solutions.',
              address: {
                '@type': 'PostalAddress',
                streetAddress: settings.company_address || 'Central Tower I, 90-B Hali Road, Block B, Gulberg II, Lahore-54660, Pakistan',
                addressLocality: 'Lahore',
                addressCountry: 'PK',
              },
              contactPoint: {
                '@type': 'ContactPoint',
                telephone: settings.company_phone || '+92 300 1234567',
                contactType: 'Customer Support',
                email: settings.company_email || 'dcsltd.pk@gmail.com',
              },
            }),
          }}
        />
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
