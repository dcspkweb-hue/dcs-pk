import localFont from 'next/font/local';

/** Body font of the services and academy pages; headings stay on the site's Antonio (--font-cond-nf) */
export const pagesFont = localFont({
  src: [
    { path: '../../app/fonts/barlow-500.woff2', weight: '500' },
    { path: '../../app/fonts/barlow-600.woff2', weight: '600' },
    { path: '../../app/fonts/barlow-700.woff2', weight: '700' },
  ],
  variable: '--font-sv',
  display: 'swap',
});
