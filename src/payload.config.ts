import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { seoPlugin } from '@payloadcms/plugin-seo'
import sharp from 'sharp'

import { getTrustedOrigins } from '@/lib/site-url'

import { Users } from './payload/collections/Users'
import { Feedback, TalkProposals } from '@/payload/collections/Submissions'
import { Media } from './payload/collections/Media'
import { Events } from './payload/collections/Events'
import { News } from './payload/collections/News'
import { AwardEditions } from './payload/collections/AwardEditions'
import { AwardWinners } from './payload/collections/AwardWinners'
import { AwardCategories } from './payload/collections/AwardCategories'
import { BoardMembers } from './payload/collections/BoardMembers'
import { Galleries } from './payload/collections/Galleries'
import { SiteSettings } from './payload/globals/SiteSettings'
import { HomePage } from './payload/globals/pages/HomePage'
import { AboutPage } from './payload/globals/pages/AboutPage'
import { MembershipPage } from './payload/globals/pages/MembershipPage'
import { AwardsPage } from './payload/globals/pages/AwardsPage'
import { PageText } from './payload/globals/pages/PageText'
import { resendAdapter } from '@payloadcms/email-resend'
import { parseSender } from './lib/email-from'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// No `serverURL`, deliberately. Payload's admin builds its API and admin links from it, so a
// fixed value would send the admin on dev.svef.is or a preview to production's API
// (cross-origin, and a different branch's code); unset, those links stay relative and work on
// whichever host the admin is opened at. Where Payload needs an absolute origin (a password
// reset email), it takes the request's Host, but only if that host is in `csrf` below, which
// is why the list names every host a deployment answers on (`getTrustedOrigins`).
//
// The old `NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'` here was never used, and could
// not have worked: that variable is Sensitive on Vercel, so the build would have baked
// localhost.
/** A database on this machine: the only kind a schema push may touch. */
function isLocalDatabase(url: string | undefined): boolean {
  if (!url) return false
  try {
    const host = new URL(url).hostname
    return host === 'localhost' || host === '127.0.0.1' || host === '::1'
  } catch {
    return false
  }
}

/**
 * A value that is really there. `vercel env pull` writes a Sensitive variable as the literal
 * string `[SENSITIVE]`, since Vercel will not hand those back, and a present-but-unusable
 * value is worse than an absent one: the adapter mounts and the first upload fails at signing
 * time with an error that names nothing. Unset placeholders on Vercel did exactly that.
 */
const supplied = (value: string | undefined): string | undefined =>
  value && value.trim() && value !== '[SENSITIVE]' ? value.trim() : undefined

/** The bucket's host, `<account id>.r2.cloudflarestorage.com`, without a scheme. */
const r2Endpoint = supplied(process.env.R2_ENDPOINT)?.replace(/^https?:\/\//, '')

/**
 * Whether media goes to R2 or to disk. Local development without credentials writes to disk
 * (`media/`, gitignored) and Payload serves it at `/api/media/file/<filename>`.
 */
const hasR2Credentials = Boolean(
  supplied(process.env.R2_BUCKET) &&
    r2Endpoint?.includes('.') &&
    supplied(process.env.R2_ACCESS_KEY_ID) &&
    supplied(process.env.R2_SECRET_ACCESS_KEY),
)

/** The bucket's public custom domain (`https://assets.svef.is`), where reads go. */
const assetUrl = supplied(process.env.NEXT_PUBLIC_ASSET_URL)?.replace(/\/+$/, '')

/*
 * Always mounted, enabled only when there are credentials to use. `alwaysInsertFields` keeps
 * the adapter's `prefix` column in the schema either way, so the database schema does not
 * depend on whether a developer has R2 credentials.
 */
const mediaStorage = s3Storage({
  enabled: hasR2Credentials,
  alwaysInsertFields: true,
  // The browser PUTs the file straight to R2 and then creates the document with a receipt,
  // instead of posting the bytes through a Vercel function: Vercel caps a request body at
  // 4.5 MB, and a photo off a phone is routinely larger. Needs the bucket's CORS policy to
  // allow PUT from every origin the admin is opened at (README, "CMS media").
  clientUploads: true,
  collections: {
    media: {
      prefix: 'media',
      // Payload's `url` field points at the asset domain rather than `/api/media/file/...`,
      // so every reader of `media.url` gets a URL Cloudflare can transform. Only with R2
      // enabled: on disk the Payload route is the only place the file is.
      ...(hasR2Credentials && assetUrl
        ? {
            generateFileURL: ({ filename, prefix }: { filename: string; prefix?: string }) =>
              `${assetUrl}/${[prefix, filename].filter(Boolean).join('/')}`,
          }
        : {}),
    },
  },
  bucket: supplied(process.env.R2_BUCKET) ?? '',
  config: {
    region: 'auto',
    endpoint: r2Endpoint ? `https://${r2Endpoint}` : undefined,
    credentials: {
      accessKeyId: supplied(process.env.R2_ACCESS_KEY_ID) ?? '',
      secretAccessKey: supplied(process.env.R2_SECRET_ACCESS_KEY) ?? '',
    },
  },
})

/**
 * Payload's own email: password resets and invitations for CMS editors. Sent through Resend
 * from the same sender as the awards emails (`AWARDS_EMAIL_FROM`), when both it and the key
 * are really set. Otherwise no adapter, and Payload writes the message to the server log,
 * which is what local work wants.
 */
const emailApiKey = supplied(process.env.RESEND_API_KEY)
const emailSender = parseSender(supplied(process.env.AWARDS_EMAIL_FROM))
const email =
  emailApiKey && emailSender
    ? resendAdapter({
        apiKey: emailApiKey,
        defaultFromAddress: emailSender.address,
        defaultFromName: emailSender.name,
      })
    : undefined

export default buildConfig({
  email,
  csrf: getTrustedOrigins(),
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' | SVEF' },
    importMap: { baseDir: path.resolve(dirname) },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
      collections: ['events', 'news'],
      globals: ['home-page', 'page-text', 'about-page', 'membership-page', 'awards-page'],
    },
  },
  // Bilingual, Icelandic-first. Fields marked `localized: true` carry per-locale
  // values; missing EN falls back to IS (see the IS-only content scope in site-plan.md).
  localization: {
    locales: [
      { label: 'Íslenska', code: 'is' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'is',
    fallback: true,
  },
  collections: [
    Users,
    // What readers send in. Append-only; see the file for why reads are closed.
    Feedback,
    TalkProposals,
    Media,
    Events,
    News,
    AwardEditions,
    AwardWinners,
    AwardCategories,
    BoardMembers,
    Galleries,
  ],
  globals: [SiteSettings, HomePage, PageText, AboutPage, MembershipPage, AwardsPage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString:
        process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '',
    },
    // Schema changes reach a hosted database through a migration, never through
    // a push from someone's laptop: `npm run migrate` runs before the build on
    // Vercel, so the deploy that needs a column is the deploy that adds it.
    //
    // Local development keeps pushing, which is why `npm run seed:dev` can drop
    // and recreate a schema in seconds. `VERCEL` is set on every Vercel build
    // and on no local one.
    //
    // It matters more here than it looks: `main` and `dev` point at the same
    // Neon database. A push from a branch whose collections have fallen behind
    // would not add tables, it would try to revert the other branch's — which
    // is why the submissions migration is hand-written and purely additive.
    //
    // The check is on the database, not only on where the code runs: a one-off
    // `payload run` script from a laptop pointed at Neon used to push too, and
    // left a "dev" row in `payload_migrations` that made the next deploy's
    // `payload migrate` stop at a prompt.
    push:
      !process.env.VERCEL &&
      isLocalDatabase(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL),
  }),
  sharp,
  plugins: [
    // CMS media lives in R2 and is served from its custom domain, where Cloudflare resizes it
    // (`src/lib/cloudflare-image.ts`). See `mediaStorage` above.
    mediaStorage,
    seoPlugin({
      collections: ['events', 'news'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${(doc as Record<string, unknown>).title} | SVEF`,
    }),
  ],
})
