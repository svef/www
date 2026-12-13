/**
 * Addresses from the old WordPress svef.is whose page lives on under a new name.
 *
 * Only pages that exist and are switched on here, plus the old awards pages, which go to the
 * submissions page until the awards page returns (see below). Old news posts and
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
  { source: '/boardmembers/:path*', destination: '/is/stjorn', permanent: true },
  { source: '/um-svef/log-svef', destination: '/is/log-svef', permanent: true },
  { source: '/innsendingar-2024', destination: '/is/innsendingar', permanent: true },
  { source: '/innsendingar-2025', destination: '/is/innsendingar', permanent: true },
  // The old awards section, its per-year winner pages (`/verdlaun/verdlaunahafar-2025`,
  // linked from the old main menu) and the winners archive (`/winners/<slug>`). `:path*`
  // matches the bare section too.
  { source: '/verdlaun/:path*', destination: '/is/innsendingar', permanent: false },
  { source: '/winners/:path*', destination: '/is/innsendingar', permanent: false },
  { source: '/en/svef-news', destination: '/en/news', permanent: true },
  { source: '/en/events-page', destination: '/en/events', permanent: true },
  { source: '/en/about-svef', destination: '/en/about', permanent: true },
  { source: '/en/about-svef/svefs-laws', destination: '/en/bylaws', permanent: true },
  { source: '/en/boardmembers/:path*', destination: '/en/board', permanent: true },
  { source: '/en/icelandic-web-awards/:path*', destination: '/en/submissions', permanent: false },
  { source: '/en/winners/:path*', destination: '/en/submissions', permanent: false },
]
