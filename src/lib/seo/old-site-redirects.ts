/**
 * Addresses from the old WordPress svef.is whose page lives on under a new name.
 *
 * Only pages that exist and are switched on here. Old news posts, the winners archive and
 * uploaded files have no counterpart and are left to 404, and nothing points at the old
 * site (gamla.svef.is). Old paths that are a section name the site still uses (`/frettir`,
 * `/vidburdir`, `/um-svef`, `/hafa-samband`) need no rule: the proxy already adds the
 * locale prefix to them.
 *
 * Written without a trailing slash: Next strips the old site's `/um-svef/stjorn/` to
 * `/um-svef/stjorn` before matching. `permanent: false` marks a stand-in for a page that is
 * switched off for now (`HIDDEN_PAGES`), the Web Awards page: point those at it and make them
 * permanent when it comes back.
 */
export const OLD_SITE_REDIRECTS: { source: string; destination: string; permanent: boolean }[] = [
  { source: '/um-svef/stjorn', destination: '/is/stjorn', permanent: true },
  { source: '/boardmembers', destination: '/is/stjorn', permanent: true },
  { source: '/um-svef/log-svef', destination: '/is/log-svef', permanent: true },
  { source: '/innsendingar-2024', destination: '/is/innsendingar', permanent: true },
  { source: '/innsendingar-2025', destination: '/is/innsendingar', permanent: true },
  { source: '/verdlaun', destination: '/is/innsendingar', permanent: false },
  { source: '/en/svef-news', destination: '/en/news', permanent: true },
  { source: '/en/events-page', destination: '/en/events', permanent: true },
  { source: '/en/about-svef', destination: '/en/about', permanent: true },
  { source: '/en/about-svef/svefs-laws', destination: '/en/bylaws', permanent: true },
  { source: '/en/boardmembers', destination: '/en/board', permanent: true },
  { source: '/en/icelandic-web-awards', destination: '/en/submissions', permanent: false },
]
