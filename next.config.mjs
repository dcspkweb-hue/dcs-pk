/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  swcMinify: true,
  experimental: {
    serverComponentsExternalPackages: ['mongoose'],
    optimizePackageImports: ['lucide-react', 'react-icons'],
    // Project showcases are Markdown files read at runtime (ISR): ship them with the server bundle
    outputFileTracingIncludes: {
      '/**/*': ['./content/projects/**/*'],
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      {
        source: '/(images|assets)/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/(logo.png|og-image.png|favicon.ico|icon.png|apple-icon.png|bg.jpg|nameplate-real-life.jpg)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/uploads/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, stale-while-revalidate=86400' },
        ],
      },
    ];
  },
  async redirects() {
    // Old and short URLs -> one canonical URL each (308). Keep in sync with SERVICE_ALIASES / COURSE_ALIASES in lib/data.ts.
    const serviceAliases = {
      cybersecurity: 'cybersecurity-services',
      'cyber-security': 'cybersecurity-services',
      'web-development': 'web-design-development',
      'software-development': 'software-application-development',
      software: 'software-application-development',
      'cloud-devops': 'cloud-devops-solutions',
      'devops-solutions': 'cloud-devops-solutions',
      'cloud-hosting': 'domain-hosting-it-support',
      'it-support': 'domain-hosting-it-support',
      'ai-automation': 'ai-automation-chatbot-development',
      ecommerce: 'ecommerce-development',
      'video-motion': 'video-editing-motion-graphics',
      'graphic-design': 'graphic-design-branding',
      'digital-marketing': 'digital-marketing-seo',
      'social-media': 'social-media-management',
    };
    const courseAliases = {
      'ai-automation-agents': 'ai-automation',
      'video-editing': 'video-editing-graphic-design',
      'video-design': 'video-editing-graphic-design',
      'graphic-design': 'graphic-designing-with-ai',
      'graphic-design-ai': 'graphic-designing-with-ai',
      'graphic-designing': 'graphic-designing-with-ai',
      'web-dev': 'web-development',
      web: 'web-development',
      'enterprise-web-dev': 'web-development',
      'computer-basics-office': 'computer-basics',
    };
    return [
      ...Object.entries(serviceAliases).map(([from, to]) => ({
        source: `/services/${from}`,
        destination: `/services/${to}`,
        permanent: true,
      })),
      ...Object.entries(courseAliases).map(([from, to]) => ({
        source: `/courses/${from}`,
        destination: `/courses/${to}`,
        permanent: true,
      })),
      { source: '/academy', destination: '/courses', permanent: true },
    ];
  },
};

export default nextConfig;
