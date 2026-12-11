import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import { PORTAL_ROUTES, ACCOUNT_ROUTES, publicPrefixes } from './src/lib/seo/private-pages'
import { OLD_SITE_REDIRECTS } from './src/lib/seo/old-site-redirects'

const nextConfig: NextConfig = {
  // Don't auto-generate AGENTS.md/CLAUDE.md in the repo.
  agentRules: false,
  sassOptions: {
    silenceDeprecations: ['legacy-js-api'],
  },
  images: {
    // Images are resized by Cloudflare at the edge, not by Vercel: media lives in R2 behind
    // `NEXT_PUBLIC_ASSET_URL`, and the loader turns a `next/image` request into a
    // `/cdn-cgi/image/...` URL there. Anything else (files in `public/`, Payload's
    // `/api/media/file/...` route locally) passes through unresized. Registered globally
    // because the `loader` prop cannot be passed from a Server Component.
    loaderFile: './src/lib/image-loader.ts',
    // Next 16 only honours a quality it has been told about.
    qualities: [75, 80, 85, 90],
  },

  /**
   * The seeded sponsor logos (`npm run seed:dev`).
   *
   * Payload derives a media document's URL from its filename (`/api/media/file/<filename>`)
   * and serves it from R2, which local development has no bucket for. The seed's placeholder
   * logos are therefore named `dev-fixture-<file>`, and this serves them from
   * `public/dev-fixtures/sponsors/<file>` instead. It matches nothing a real upload is called,
   * and `beforeFiles` puts it ahead of the Payload route.
   */
  async rewrites() {
    return {
      beforeFiles: [
        // The seed's placeholder album photos, ahead of the sponsor rule below.
        {
          source: '/api/media/file/dev-fixture-photo-:file',
          destination: '/dev-fixtures/photos/photo-:file',
        },
        {
          source: '/api/media/file/dev-fixture-:file',
          destination: '/dev-fixtures/sponsors/:file',
        },
      ],
      afterFiles: [],
      fallback: [],
    }
  },

  // The old WordPress site's addresses for pages that moved (`old-site-redirects.ts`).
  async redirects() {
    return OLD_SITE_REDIRECTS
  },
  /**
   * Keep preview deployments out of search results.
   *
   * Every branch build serves the whole site on its own hostname — dev.svef.is
   * among them — with no canonical pointing at production, so an indexed
   * preview competes with the real site exactly as the old WordPress did
   * (svef/www#92).
   *
   * A header rather than a `robots.txt` disallow, for the reason set out in
   * `src/app/robots.ts`: blocking the crawl would stop a crawler ever fetching
   * the page, so it would never see the `noindex` — and anything already
   * indexed would stay indexed with no way to ask for its removal. This covers
   * every response, including files a `<meta>` tag cannot reach.
   *
   * `VERCEL_ENV` is 'production' only for the production deployment, 'preview'
   * for every branch build, and unset locally.
   */
  async headers() {
    /**
     * `/skjar/*` is the event screens: full-screen pages shown on a display at
     * an event, never linked from the site and of no use to a reader. They are
     * static files under `public/`, so they are public the moment the site is —
     * obscure, not secret, and the repository is public, so treat the URL as
     * known rather than hidden. The header keeps them out of search results on
     * every deployment, production included.
     */
    const screens = {
      source: '/skjar/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }

    /**
     * The signed-in portal and the account flows (`src/lib/seo/private-pages.ts`), at their
     * visible addresses in both languages. Their pages already say `noindex` in a `<meta>`;
     * the header also covers the responses that have no page to carry one, such as the
     * redirect a signed-out visitor gets from the portal to sign-in.
     */
    const privatePages = publicPrefixes([...PORTAL_ROUTES, ...ACCOUNT_ROUTES]).map((prefix) => ({
      source: `${prefix}/:path*`,
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }))

    if (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production') {
      return [screens, ...privatePages]
    }
    return [
      screens,
      ...privatePages,
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}

export default withPayload(nextConfig)
