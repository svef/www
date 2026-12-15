/**
 * DEVELOPMENT FIXTURES — not real content.
 * =======================================
 *
 * Fixture copy for `npm run seed:dev`. Every string here is transcribed from the
 * Claude Design export that is the design of record for the full site
 * (`SVEF Website (standalone).html`, alongside the maintainer's working notes) —
 * its page copy and its prototype data arrays (`upcoming`, `eventsPast`,
 * `winners`, `categories`, `board`, `faqData`, `news`, `albums`).
 *
 * This is deliberately NOT the route for real content. Real content entry is
 * issue #29; this file only exists so that local pages, Storybook shots and
 * agent screenshots have something truthful to render. Nothing here should be
 * copied into production.
 *
 * Rules this file follows:
 *
 * - **No invention.** If the export does not say it, it is not here. Fields the
 *   export has no value for (social URLs, ticket URLs, board bios, board intro,
 *   news authors, judge blurbs for three of the 2025 winners) are left unset
 *   rather than filled with plausible-looking fiction.
 * - **Icelandic only, almost everywhere.** The export is an Icelandic prototype:
 *   its language toggle renders "English copy is not available for this page yet
 *   — showing Icelandic." So `en` is seeded for exactly the two values where an
 *   English form is actually attested (the site plan's IA line "Vefverðlaunin /
 *   Icelandic Web Awards"). Everything else is left unset on purpose, so the
 *   is → en fallback is what a page-wiring change is verified against.
 * - **Times.** The export gives clock times for upcoming events only. Past
 *   events that carry a date but no time use 12:00Z (Iceland is UTC year-round),
 *   which is a neutral placeholder, not a claim about when they started.
 * - **No media.** R2 is not provisioned, so every `upload` relationship
 *   (coverImage, photo, gallery, gallery images, brand assets, winner
 *   screenshots) is left unset. Gallery documents are created with an empty
 *   `images` array so the albums exist and can be filled once R2 is live.
 */

type LexicalTextNode = {
  detail: 0
  format: 0
  mode: 'normal'
  style: ''
  text: string
  type: 'text'
  version: 1
}

type LexicalBlockNode = {
  children: LexicalTextNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  tag?: 'h2'
  textFormat: 0
  type: 'paragraph' | 'heading' | 'quote'
  version: 1
}

type LexicalListItemNode = {
  children: LexicalTextNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  type: 'listitem'
  value: number
  version: 1
}

type LexicalListNode = {
  children: LexicalListItemNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  listType: 'bullet'
  start: 1
  tag: 'ul'
  type: 'list'
  version: 1
}

export type RichTextValue = {
  root: {
    children: (LexicalBlockNode | LexicalListNode)[]
    direction: 'ltr'
    format: ''
    indent: 0
    type: 'root'
    version: 1
  }
}

/**
 * A paragraph, `{ h2 }` for a section heading, `{ quote }` for a pull quote, or `{ ul }`
 * for a bulleted list.
 */
export type Block = string | { h2: string } | { quote: string } | { ul: string[] }

const textNode = (text: string): LexicalTextNode => ({
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  type: 'text',
  version: 1,
})

type TextBlock = Exclude<Block, { ul: string[] }>

const blockText = (block: TextBlock): string =>
  typeof block === 'string' ? block : 'h2' in block ? block.h2 : block.quote

const blockType = (block: TextBlock) => {
  if (typeof block === 'string') return { type: 'paragraph' as const }
  if ('h2' in block) return { type: 'heading' as const, tag: 'h2' as const }
  return { type: 'quote' as const }
}

const listNode = (items: string[]): LexicalListNode => ({
  children: items.map((item, i) => ({
    children: [textNode(item)],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'listitem',
    value: i + 1,
    version: 1,
  })),
  direction: 'ltr',
  format: '',
  indent: 0,
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  type: 'list',
  version: 1,
})

const blockNode = (block: Block): LexicalBlockNode | LexicalListNode =>
  typeof block === 'object' && 'ul' in block
    ? listNode(block.ul)
    : {
        children: [textNode(blockText(block))],
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
        ...blockType(block),
      }

/** Builds the Lexical editor state that Payload's richText fields store. */
export const richText = (blocks: Block[]): RichTextValue => ({
  root: {
    children: blocks.map(blockNode),
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
})

/**
 * Titled sections from blocks written as one flow: each `{ h2 }` starts a section and
 * titles it, the blocks after it until the next are its text.
 */
export const sections = (blocks: Block[]): { title: string; text: RichTextValue }[] => {
  const out: { title: string; blocks: Block[] }[] = []
  for (const block of blocks) {
    if (typeof block === 'object' && 'h2' in block) out.push({ title: block.h2, blocks: [] })
    else if (out.length > 0) out[out.length - 1].blocks.push(block)
    else throw new Error('sections(): text before the first heading has no section')
  }
  return out.map(({ title, blocks: b }) => ({ title, text: richText(b) }))
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

/**
 * Placeholder sponsor logos: invented names, drawn for the purpose (`public/dev-fixtures/sponsors`),
 * never a real brand's mark. Three proportions on purpose — a wide wordmark, a square mark and a
 * PNG — so the event page's height-normalised logo row has something uneven to normalise.
 */
export const sponsorLogos = {
  nordurljos: { file: 'nordurljos.svg', mimeType: 'image/svg+xml', width: 420, height: 96, alt: 'Norðurljós' },
  kaldur: { file: 'kaldur.svg', mimeType: 'image/svg+xml', width: 120, height: 120, alt: 'Kaldur' },
  hraunmolar: { file: 'hraunmolar.png', mimeType: 'image/png', width: 600, height: 140, alt: 'Hraunmolar' },
} as const

export type SponsorFixture = {
  name: string
  logo: keyof typeof sponsorLogos
  url?: string
  label?: string
  labelEn?: string
}

/**
 * A moment `days` from `now` (default: now) at `hour`:00 UTC — Iceland has no daylight
 * saving, so UTC is wall-clock time — lasting `hours`. Upcoming fixtures are written this
 * way rather than as dates so that they stay upcoming: a date typed in November is a past
 * event by spring, and the upcoming views then have nothing to show (svef/www#141).
 */
export function relativeSlot(
  days: number,
  hour: number,
  hours: number,
  now: Date = new Date(),
): { startDate: string; endDate: string } {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days, hour))
  return {
    startDate: start.toISOString(),
    endDate: new Date(start.getTime() + hours * 3_600_000).toISOString(),
  }
}

export type EventFixture = {
  slug: string
  /**
   * The slug an English reader sees. Where a document has no English version at
   * all, leaving this out keeps the Icelandic slug in both languages, which is
   * what the body copy already does when it falls back.
   */
  slugEn?: string
  title: string
  titleEn?: string
  startDate: string
  endDate?: string
  location?: string
  locationEn?: string
  /** Where to buy a ticket. Without one the page renders no button. */
  ticketUrl?: string
  /** Street line under `location` — the export's sidebar prints both. */
  venueAddress?: string
  /** ISK. The export gives these only for the 2026 awards. */
  ticketPrice?: number
  memberPrice?: number
  accessibility?: string
  description?: Block[]
  descriptionEn?: Block[]
  /** Entered per event; the same sponsor on two events is entered twice. */
  sponsors?: SponsorFixture[]
}

export const events: EventFixture[] = [
  // The association's real autumn programme. Both events are held in Icelandic,
  // which the English copy says rather than leaving an English reader to find
  // out on the night.
  {
    slug: 'sigurvegarar-segja-fra-svef-x-kolibri',
    slugEn: 'winners-tell-their-stories',
    title: 'Sigurvegarar segja frá – SVEF x Kolibri',
    titleEn: 'Winners tell their stories – SVEF x Kolibri',
    startDate: '2026-10-08T17:00:00.000Z',
    endDate: '2026-10-08T20:00:00.000Z',
    location: 'Skrifstofur Kolibri',
    locationEn: 'Kolibri’s offices',
    venueAddress: 'Borgartún 26, 105 Reykjavík',
    // No `ticketPrice`: the event is free, and 0 would print as "0 kr.".
    description: [
      'SVEF og Kolibri blása til fyrsta viðburðar vetrarins. Við kynnumst verðlaunaverkefnum af Íslensku vefverðlaununum — sögunum á bak við þau og hvar þau standa í dag. Erindi 17–18:30, spjall og tengslamyndun eftirá. Léttar veitingar í boði.',
      'Helena Rut og Gunnar Bjarki, stofnendur Undralings, segja okkur frá verkefninu sínu sem var valið app ársins, stafræn lausn ársins og verkefni ársins 2025!',
      'Frilli, hönnuður hjá Kolibri, segir okkur frá Okkar heimi, sem var valinn samfélagsvefur ársins 2025.',
      'Rakel Björt, framendaforritari hjá Helix Health, segir okkur frá Silva, sem hreppti verðlaunin fyrir tækninýtingu ársins 2025.',
    ],
    descriptionEn: [
      'SVEF and Kolibri open the winter season. We get to know the award-winning projects from the Icelandic Web Awards — the stories behind them and where they stand today. Talks from 17:00 to 18:30, with conversation and networking afterwards. Light refreshments provided. The event is held in Icelandic.',
      'Helena Rut and Gunnar Bjarki, founders of Undralingur, tell us about their project, which was named app of the year, digital solution of the year and project of the year 2025!',
      'Frilli, designer at Kolibri, tells us about Okkar heimur, named community website of the year 2025.',
      'Rakel Björt, front-end developer at Helix Health, tells us about Silva, which won the award for use of technology in 2025.',
    ],
  },
  {
    slug: 'vefthroun-og-gervigreind',
    slugEn: 'web-development-and-ai',
    title: 'Vefþróun og gervigreind: Hvað er framundan?',
    titleEn: 'Web development and AI: what lies ahead?',
    startDate: '2026-10-21T11:50:00.000Z',
    endDate: '2026-10-21T14:00:00.000Z',
    location: 'Harpa, Kaldalón (1. hæð)',
    locationEn: 'Harpa, Kaldalón (1st floor)',
    venueAddress: 'Austurbakki 2, 101 Reykjavík',
    // Ský sells the tickets, so the button leaves the site.
    ticketUrl: 'https://www.sky.is/vidburdur/3165-2026-vidburdur-1021',
    description: [
      'Vefþróun er á stöðugri hreyfingu og breytingarnar gerast hratt. Við fáum reynslubolta úr vefheiminum til að rýna í nýjustu stefnur og strauma og spá fyrir um hvað er framundan. Viðburðurinn er haldinn af Ský í samstarfi við Samtök vefiðnaðarins.',
      'Pablo Santos, Íslandsbanka. Guðmundur Bjarni Sigurðsson og Jón Kári Eldon, Júní. Ólafur Kjartansson, Hugsmiðjunni. Steinar Ingi Farestveit, Kolibri. Klara Arnalds, Avo. Freyr Friðfinnsson hjá Samtökum iðnaðarins stýrir umræðum.',
    ],
    descriptionEn: [
      'Web development is in constant motion and the changes come quickly. We bring together experienced people from the web industry to examine the latest trends and to consider what lies ahead. The event is held by Ský in collaboration with SVEF, and is held in Icelandic.',
      'Pablo Santos, Íslandsbanki. Guðmundur Bjarni Sigurðsson and Jón Kári Eldon, Júní. Ólafur Kjartansson, Hugsmiðjan. Steinar Ingi Farestveit, Kolibri. Klara Arnalds, Avo. Freyr Friðfinnsson of the Federation of Icelandic Industries moderates the discussion.',
    ],
  },

  // A past event, so the events index has a "Liðnir viðburðir" card and an album to
  // link it to (svef/www#141). Held on the date its album carries; nothing else about
  // it is claimed — no venue, no description — because the real record is not in the
  // CMS yet.
  {
    slug: 'kludurkvold',
    title: 'Klúðurkvöld',
    startDate: '2026-03-13T18:00:00.000Z',
  },
  // ---- Upcoming, always: dated relative to the day the seed runs ----------------------------
  // The two real events above are over, so without these the upcoming views have nothing in
  // them. Dev fixtures, not the programme; they re-date themselves on every `seed:dev`.
  {
    slug: 'kludurkvold-haust',
    slugEn: 'fuckup-night-autumn',
    title: 'Klúðurkvöld: haustútgáfa',
    titleEn: 'Fuckup night: autumn edition',
    ...relativeSlot(9, 20, 2.5),
    location: 'Iðnó',
    locationEn: 'Iðnó',
    venueAddress: 'Vonarstræti 3, 101 Reykjavík',
    accessibility: 'Gengið er inn á jarðhæð, án þrepa. Táknmálstúlkun er í boði sé þess óskað.',
    description: [
      'Klúðurkvöldið snýr aftur. Fimm manneskjur úr vefbransanum segja frá verkefnum sem fóru út af sporinu — og hvað þær myndu gera öðruvísi næst.',
      'Engar glærur yfir tíu, enginn dómur og nóg af hlátri. Eftir erindin er opinn bar og spjall.',
      { h2: 'Fyrir hverja?' },
      'Viðburðurinn er opinn öllum sem starfa við vefinn eða hafa áhuga á honum: hönnuðum, forriturum, verkefnastjórum, efnisfólki og nemum. Félagar SVEF fá frítt inn.',
    ],
    descriptionEn: [
      'The fuckup night is back. Five people from the web industry tell the story of a project that went off the rails — and what they would do differently next time.',
      'No slide decks over ten, no judgement and plenty of laughter. Open bar and conversation after the talks.',
      { h2: 'Who is it for?' },
      'Open to everyone who works with the web or cares about it: designers, developers, project managers, content people and students. SVEF members attend free.',
    ],
    sponsors: [
      { name: 'Norðurljós', logo: 'nordurljos', url: 'https://example.com/nordurljos', label: 'Drykkir í boði', labelEn: 'Beverages sponsored by' },
      { name: 'Kaldur', logo: 'kaldur', url: 'https://example.com/kaldur', label: 'Drykkir í boði', labelEn: 'Beverages sponsored by' },
      { name: 'Hraunmolar', logo: 'hraunmolar', label: 'Veitingar í boði', labelEn: 'Food sponsored by' },
    ],
  },
  {
    slug: 'adgengi-i-verki',
    slugEn: 'accessibility-in-practice',
    title: 'Aðgengi í verki: vinnustofa',
    titleEn: 'Accessibility in practice: workshop',
    ...relativeSlot(23, 13, 3),
    location: 'Gróska',
    locationEn: 'Gróska',
    venueAddress: 'Bjargargata 1, 102 Reykjavík',
    ticketUrl: 'https://example.com/skraning',
    ticketPrice: 4900,
    memberPrice: 3900,
    description: [
      'Hagnýt vinnustofa um aðgengi: við förum í gegnum raunveruleg dæmi, prófum með hjálpartækjum og lagfærum það sem finnst.',
      'Taktu með eigin fartölvu og verkefni sem þú vilt rýna í.',
    ],
    descriptionEn: [
      'A hands-on accessibility workshop: we go through real examples, test with assistive technology and fix what we find.',
      'Bring your own laptop and a project you want to review.',
    ],
  },
  {
    slug: 'morgunkaffi-honnunarkerfi',
    slugEn: 'morning-coffee-design-systems',
    title: 'Morgunkaffi: hönnunarkerfi í raunheimum',
    titleEn: 'Morning coffee: design systems in the real world',
    ...relativeSlot(61, 8, 1.5),
    location: 'Bíó Paradís',
    locationEn: 'Bíó Paradís',
    venueAddress: 'Hverfisgata 54, 101 Reykjavík',
    description: [
      'Kaffi, kruðerí og spjall um hönnunarkerfi sem lifa af raunveruleikann: hvað virkar, hvað ekki og hver á að sjá um þetta allt saman.',
    ],
    descriptionEn: [
      'Coffee, pastries and a conversation about design systems that survive the real world: what works, what does not and who is supposed to look after it all.',
    ],
  },
  {
    slug: 'framendakvold',
    slugEn: 'frontend-night',
    title: 'Framendakvöld: CSS í dag',
    titleEn: 'Front-end night: CSS today',
    ...relativeSlot(90, 17, 2.5),
    location: 'Hafnarhúsið',
    locationEn: 'Hafnarhúsið',
    venueAddress: 'Tryggvagata 17, 101 Reykjavík',
    description: ['Container queries, :has() og allt hitt: hvað er hægt að nota á morgun og hvað bíður.'],
    descriptionEn: ['Container queries, :has() and the rest: what you can use tomorrow and what can wait.'],
  },
  {
    slug: 'hradstefnumot',
    slugEn: 'speed-dating',
    title: 'Hraðstefnumót: nemar og vefstofur',
    titleEn: 'Speed dating: students and agencies',
    ...relativeSlot(120, 16, 2),
    location: 'Háskólinn í Reykjavík',
    locationEn: 'Reykjavík University',
    venueAddress: 'Menntavegur 1, 102 Reykjavík',
    description: ['Nemar hitta vefstofur í stuttum samtölum. Tíu mínútur á mann, engin ferilskrá nauðsynleg.'],
    descriptionEn: ['Students meet agencies in short conversations. Ten minutes each, no CV needed.'],
  },
]

export type NewsFixture = {
  slug: string
  title: string
  publishedAt: string
  excerpt: string
  body?: Block[]
  /**
   * Byline, one fixture per case (svef/www#142): a board member by `name`
   * (the relation, shown with photo and role), a plain-text author who is not
   * on the board, or neither.
   */
  authorMemberName?: string
  author?: string
}

export const news: NewsFixture[] = [
  {
    slug: 'ny-stjorn-er-tekin-vid',
    // The export's byline for this article: the chair, with role.
    authorMemberName: 'Salena Raquel Kauffman',
    title: 'Ný stjórn er tekin við',
    publishedAt: '2026-05-22T12:00:00.000Z',
    excerpt: 'Ný stjórn SVEF tók við störfum á aðalfundi samtakanna þann 22. maí.',
    body: [
      'Ný stjórn SVEF tók við störfum á aðalfundi samtakanna þann 22. maí síðastliðinn. Stjórnin samanstendur af kempum og nýliðum í faginu sem eiga það sameiginlegt að brenna fyrir vefmálum.',
      'Á fundinum var farið yfir starfsárið sem er að baki: átta viðburði, tvö Klúðurkvöld og vefverðlaun sem seldust upp á tíu dögum. Fráfarandi stjórn var þökkuð vel unnin störf.',
      { h2: 'Áherslur næsta starfsárs' },
      'Stjórnin ætlar að leggja áherslu á aðgengismál, fjölbreyttari viðburði utan höfuðborgarsvæðisins og að efla tengsl við menntastofnanir. Fyrsti viðburður starfsársins verður í október.',
      {
        quote:
          '„Við hlökkum mikið til starfsársins með ykkur og getum ekki beðið eftir að halda vefverðlaunin í 26. sinn.“',
      },
      'Nánari upplýsingar um dagskrá og staðsetningu verða birtar á samfélagsmiðlum og hér á vefnum á næstu vikum.',
    ],
  },
  {
    slug: 'innsendingar-opna-i-agust',
    // A text-only author: someone outside the board, shown as a name alone.
    author: 'Ritstjórn vefsins',
    title: 'Innsendingar opna í ágúst',
    publishedAt: '2026-05-08T12:00:00.000Z',
    excerpt: 'Flokkarnir verða 13 talsins og nýr flokkur bætist við: Nýliði ársins.',
  },
  {
    slug: 'kludurkvold-i-mars-thad-sem-vid-laerdum',
    title: 'Klúðurkvöld í mars: það sem við lærðum',
    publishedAt: '2026-04-19T12:00:00.000Z',
    excerpt: 'Sjö sögur af mistökum og ein mjög dýr lexía um gagnaflutninga.',
  },
  {
    slug: 'adgengi-verdur-ahersluatridi-arsins',
    title: 'Aðgengi verður áhersluatriði ársins',
    publishedAt: '2026-03-02T12:00:00.000Z',
    excerpt: 'Stjórnin setur aðgengismál í forgang á starfsárinu 2026.',
  },
  {
    slug: 'vefverdlaunin-faerast-i-silfurberg',
    title: 'Vefverðlaunin færast í Silfurberg',
    publishedAt: '2026-01-15T12:00:00.000Z',
    excerpt: 'Stærri salur eftir að hátíðin seldist upp á tíu dögum í fyrra.',
  },
  {
    slug: 'thakkir-fyrir-vefverdlaunin-2025',
    title: 'Þakkir fyrir vefverðlaunin 2025',
    publishedAt: '2025-12-04T12:00:00.000Z',
    excerpt: 'Uppselt hús, þrettán verðlaunahafar og eitt mjög gott eftirpartý.',
  },
]

export type GalleryFixture = {
  title: string
  date: string
  /**
   * Slug of the event this album documents, where that event exists. The real
   * past events are not in the CMS yet, so these albums are unlinked until they
   * are rather than pointing at a slug nothing resolves.
   */
  eventSlug?: string
  /** Placeholder photos in the album. Zero is a deliberate case: `/myndir` hides such an album. */
  photos: number
}

/**
 * Two albums have photos and one has none, so the seed exercises both what `/myndir` shows
 * and what it hides (an album with no photos is left off the page).
 */
export const galleries: GalleryFixture[] = [
  { title: 'Íslensku vefverðlaunin 2025', date: '2025-11-15T12:00:00.000Z', photos: 8 },
  {
    title: 'Klúðurkvöld',
    date: '2026-03-13T12:00:00.000Z',
    eventSlug: 'kludurkvold',
    photos: 8,
  },
  { title: 'Aðalfundur 2026', date: '2026-05-22T12:00:00.000Z', photos: 0 },
]

export type BoardMemberFixture = {
  name: string
  role: string
  company?: string
  /** Dev fixture text, long enough to exercise the board page's layout. The real bios live in the CMS. */
  bio?: string
  /** Fixture profile links (example.com), to exercise the icons. */
  links?: Partial<Record<'website' | 'linkedin' | 'x' | 'instagram' | 'tiktok' | 'facebook', string>>
  order: number
}

export const boardMembers: BoardMemberFixture[] = [
  {
    name: 'Salena Raquel Kauffman',
    role: 'Formaður · UX/UI hönnuður',
    company: 'JúnÍ Digital',
    bio: 'Prófunartexti fyrir þróunarumhverfið. Hér kemur stutt lýsing á stjórnarmanni: við hvað hann starfar, hvar hann hefur unnið og hvað hann vill leggja af mörkum í starfi SVEF.\n\nSeinni málsgrein, til að sýna bil á milli málsgreina í lengri texta.',
    links: {
      website: 'https://example.com',
      linkedin: 'https://www.linkedin.com/in/example',
      x: 'https://x.com/example',
      instagram: 'https://www.instagram.com/example',
      tiktok: 'https://www.tiktok.com/@example',
      facebook: 'https://www.facebook.com/example',
    },
    order: 1,
  },
  { name: 'Sigurður Snær Eiríksson', role: 'Gjaldkeri & vefstjóri · forritari', company: 'Dacoda', order: 2 },
  {
    name: 'Sveinn Steinarsson',
    role: 'Ritari · vefþróun',
    bio: 'Prófunartexti fyrir þróunarumhverfið, ein málsgrein sem sýnir hvernig styttri lýsing fer undir nafni og hlutverki.',
    order: 3,
  },
  { name: 'Margrét Rúnarsdóttir', role: 'Meðstjórnandi · markaðsmál', order: 4 },
  { name: 'Kolfinna Pétursdóttir', role: 'Meðstjórnandi · viðburðir', order: 5 },
  { name: 'Brian Johannessen', role: 'Meðstjórnandi · hönnun', order: 6 },
  { name: 'Petra Dís Magnúsdóttir', role: 'Meðstjórnandi · vefverðlaunin', order: 7 },
  { name: 'Jón Andri Óskarsson', role: 'Varamaður · nýir vefir', order: 8 },
]

export type AwardCategoryFixture = {
  slug: string
  name: string
  /**
   * The English name, where the repo already had one.
   *
   * The export is Icelandic only, so these are not read from it — they are the
   * strings the awards page carried as a literal before it was wired to Payload,
   * kept so that switching the source of truth is not a downgrade for an English
   * reader. `Efnistök & texti` and `Nýliði ársins` are new: the literal never had
   * them, so their English is new too and the board should confirm it.
   */
  nameEn: string
  order: number
}

/** The 13 categories, in the export's order. */
export const awardCategories: AwardCategoryFixture[] = [
  { slug: 'vefur-arsins', name: 'Vefur ársins', nameEn: 'Site of the Year', order: 1 },
  { slug: 'honnun-og-vidmot', name: 'Hönnun & viðmót', nameEn: 'Design & Interface', order: 2 },
  {
    slug: 'fyrirtaekjavefur-litid',
    name: 'Fyrirtækjavefur — lítið',
    nameEn: 'Corporate site — small',
    order: 3,
  },
  {
    slug: 'fyrirtaekjavefur-medalstort',
    name: 'Fyrirtækjavefur — meðalstórt',
    nameEn: 'Corporate site — medium',
    order: 4,
  },
  {
    slug: 'fyrirtaekjavefur-stort',
    name: 'Fyrirtækjavefur — stórt',
    nameEn: 'Corporate site — large',
    order: 5,
  },
  { slug: 'markadsvefur', name: 'Markaðsvefur', nameEn: 'Marketing site', order: 6 },
  { slug: 'soluvefur', name: 'Söluvefur', nameEn: 'Sales site', order: 7 },
  { slug: 'snjalllausn', name: 'Snjalllausn', nameEn: 'Digital solution', order: 8 },
  { slug: 'vefkerfi', name: 'Vefkerfi', nameEn: 'Web system', order: 9 },
  { slug: 'app-arsins', name: 'App ársins', nameEn: 'App of the Year', order: 10 },
  { slug: 'adgengi', name: 'Aðgengi', nameEn: 'Accessibility', order: 11 },
  { slug: 'efnistok-og-texti', name: 'Efnistök & texti', nameEn: 'Content & copy', order: 12 },
  { slug: 'nylidi-arsins', name: 'Nýliði ársins', nameEn: 'Newcomer of the Year', order: 13 },
]

export type AwardEditionFixture = {
  year: number
  ceremonyDate?: string
  venue?: string
  headline?: string
  headlineEn?: string
  submissionDeadline?: string
  submissionUrl?: string
  ticketsOnSaleFrom?: string
  ticketUrl?: string
}

/**
 * The years the export's archive tabs offer, plus the upcoming 2026 ceremony.
 *
 * Only 2026 carries ceremony detail, because only 2026 has any in the export:
 * its awards page draws one ceremony block, for the edition that has not
 * happened yet. 2020–2024 are years and nothing else until the historical import
 * (#31) fills them in, and the archive renders them that way rather than
 * pretending otherwise.
 *
 * No `submissionUrl` and no `ticketUrl`. The export draws both calls to action
 * as bare `<button>` elements with no href and no handler, so there is nothing
 * to transcribe — and a plausible-looking `https://svef.is/midar` in a fixture
 * is worse than nothing, because it renders as a live anchor on the
 * association's real production domain and reads as researched. `/um-svef`'s
 * press list set the precedent in #21 by deliberately carrying no URLs for
 * exactly this reason.
 *
 * The ceremony block renders no button for a URL that is not set, which is an
 * honest picture of "the board has not filled these in yet" and exercises a path
 * nothing else covers. The button-present path is covered by `CeremonyBlock`'s
 * own tests and by the `WinnerCard`/ceremony stories instead.
 */
export const awardEditions: AwardEditionFixture[] = [
  {
    // The edition is named for the work it judges, not the night it is handed
    // out: these are the awards for projects done in 2026, given in March 2027.
    year: 2026,
    // Iceland keeps UTC all year, so this Z timestamp is the local time exactly.
    ceremonyDate: '2027-03-19T19:30:00.000Z',
    headline: '19. mars',
    headlineEn: '19 March',
    // No submission deadline and no ticket date. Both were left over from the
    // November 2026 ceremony and had already passed; the date of the ceremony is
    // the only thing settled so far. The page renders neither line when unset.
  },
  { year: 2025, ceremonyDate: '2025-11-15T12:00:00.000Z' },
  { year: 2024 },
  { year: 2023 },
  { year: 2022 },
  { year: 2021 },
  { year: 2020 },
]

export type AwardWinnerFixture = {
  siteName: string
  year: number
  categorySlug: string
  blurb?: string
  isSpecial: boolean
}

/**
 * The 2025 winners the export's home page and archive show. The export's own
 * archive rows for 2020–2024 carry only a placeholder blurb ("Umsögn dómnefndar
 * birtist hér þegar söguleg gögn hafa verið flutt inn"), so they are not seeded —
 * the historical import owns those.
 *
 * `isSpecial` has no counterpart in the export. It is derived from the field's
 * own label in `AwardWinners.ts` ("Special recognition (Design & interface,
 * Accessibility, Project of the year…)"), which names exactly the categories
 * flagged here — it is not a value read from the export.
 */
export const awardWinners: AwardWinnerFixture[] = [
  {
    siteName: 'nafn.is',
    year: 2025,
    categorySlug: 'vefur-arsins',
    blurb: 'Framúrskarandi heildarupplifun, hraði og efnistök.',
    isSpecial: false,
  },
  {
    siteName: 'studio.is',
    year: 2025,
    categorySlug: 'honnun-og-vidmot',
    blurb: 'Djarft myndmál og ótrúlega öguð týpógrafía.',
    isSpecial: true,
  },
  {
    siteName: 'adgengi.is',
    year: 2025,
    categorySlug: 'adgengi',
    blurb: 'Til fyrirmyndar í lyklaborðsstýringu og skjálesurum.',
    isSpecial: true,
  },
  { siteName: 'appid.is', year: 2025, categorySlug: 'app-arsins', isSpecial: false },
  { siteName: 'verslun.is', year: 2025, categorySlug: 'soluvefur', isSpecial: false },
  { siteName: 'lausn.is', year: 2025, categorySlug: 'snjalllausn', isSpecial: false },
]

// ---------------------------------------------------------------------------
// Globals
// ---------------------------------------------------------------------------

export const siteSettings = {
  meta: {
    title: 'SVEF — Samtök vefiðnaðarins',
    description: 'Samtök vefiðnaðarins — fagfélag fólksins sem býr til vefinn á Íslandi.',
  },
  footer: {
    contactHeading: 'Hafðu samband',
    programmeHeading: 'Dagskrá',
    aboutHeading: 'Um SVEF',
    involvedHeading: 'Taktu þátt',
  },
  footerBlurb:
    'Samtök vefiðnaðarins eru fagsamtök þeirra er starfa að vefmálum á Íslandi.',
  contactEmail: 'svef@svef.is',
  // The association's real profiles, as used on the landing page.
  social: {
    facebook: 'https://www.facebook.com/vefidnadurinn',
    instagram: 'https://www.instagram.com/_svef_/',
    linkedin: 'https://www.linkedin.com/company/sveficeland/',
    // m.me/<page username> opens a Messenger thread with the page.
    messenger: 'https://m.me/vefidnadurinn',
  },
}

/**
 * English for the footer blurb, for the same reason as `membershipEn`: the
 * copy already existed as a literal in the app (the i18n dictionary, which the
 * footer used before it read Payload) and moving the footer onto the CMS should
 * not lose it.
 *
 * It matters more here than elsewhere. The footer is on all sixteen pages, and
 * a chrome string that lives only in a source file is one an editor cannot
 * reach: rewriting the blurb in the admin would change every Icelandic page and
 * silently change nothing in English. Seeding both locales means the ordinary
 * field-level fallback applies and the footer behaves like every other surface.
 */
export const siteSettingsEn = {
  meta: {
    title: 'SVEF — the Icelandic Web Industry Association',
    description:
      'SVEF is the professional association for the people who build the web in Iceland.',
  },
  footer: {
    contactHeading: 'Get in touch',
    programmeHeading: 'Programme',
    aboutHeading: 'About SVEF',
    involvedHeading: 'Get involved',
  },
  footerBlurb:
    'The Icelandic Web Industry Association is the professional body for people who work on the web in Iceland.',
}

export const homePage = {
  // One row per line, as the export breaks the headline.
  heroLines: [
    { text: 'Félag fólksins' },
    { text: 'sem býr til' },
    { text: 'vefinn á Íslandi.' },
  ],
  heroPrimaryLabel: 'Senda inn verkefni',
  // Not localized: written once, linked in the reader's language.
  heroPrimaryLink: '/innsendingar',
  heroSecondaryLabel: 'Sjá viðburði',
  heroSecondaryLink: '/vidburdir',
  introBand: {
    text: 'Við erum fólkið á bak við vefinn á Íslandi. Við hittumst á viðburðum, veitum Íslensku vefverðlaunin og lærum hvert af öðru.',
  },
  eventsSection: {
    heading: 'Næstu viðburðir',
    lead: 'Fyrirlestrar, tengslamyndun og fleira fyrir fólkið í vefbransanum. Við auglýsum alla viðburði SVEF hér og á samfélagsmiðlum okkar.',
    linkLabel: 'Allir viðburðir',
  },
  awardsSection: {
    lines: [{ text: 'Íslensku' }, { text: 'vefverðlaunin' }],
    meta: '19. mars 2027',
    teaser: 'Opnað verður fyrir innsendingar 11. desember 2026',
    openLinkLabel: 'Senda inn verkefni',
  },
  showUpcomingEvents: true,
}

/**
 * English for the home page's localized fields, from the export's own translation.
 *
 * Seeded, unlike most English on this site, because the home `<h1>` is the hero lines:
 * left to fall back, `/en` would open on an Icelandic headline and every reader of the
 * English site would meet the translation note before anything else. The `is` -> `en`
 * fallback is still exercised on the same page by the events, whose titles are
 * Icelandic-only in these fixtures.
 */
export const homePageEn = {
  heroLines: [{ text: 'The people who' }, { text: 'build the web' }, { text: 'in Iceland.' }],
  heroPrimaryLabel: 'Send in a submission',
  heroSecondaryLabel: 'See events',
  introBand: {
    text: 'We are the people behind the web in Iceland. We meet at events, host the Icelandic Web Awards and learn from each other.',
  },
  eventsSection: {
    heading: 'Upcoming events',
    lead: 'Talks, networking and more for people in the web industry. Events are announced here and on our socials.',
    linkLabel: 'All events',
  },
  awardsSection: {
    lines: [{ text: 'The Icelandic' }, { text: 'Web Awards' }],
    meta: '19 March 2027',
    teaser: 'Submissions open 11 December 2026',
    openLinkLabel: 'Send in a submission',
  },
}

/**
 * The `page-text` global: the heading and intro of the pages without a global of their
 * own, and the running text on some. `{year}`, `{percent}` and `{date}` are filled in by
 * the submissions page. The feedback subjects are one row each, labelled per language
 * (`seed-dev.ts` writes the English labels onto the Icelandic rows).
 */
export const pageText = {
  events: {
    title: 'Viðburðir',
    lead: 'Fyrirlestrar, tengslamyndun og fleira fyrir fólkið í vefbransanum. Við auglýsum alla viðburði SVEF hér og á samfélagsmiðlum okkar.',
  },
  news: { title: 'Fréttir', lead: 'Hvað er að frétta? Allt það nýjasta frá SVEF.' },
  photos: {
    title: 'Myndir',
    lead: 'Myndasöfn frá viðburðum SVEF. Smelltu á mynd til að stækka — örvatakkar fletta, ESC lokar.',
  },
  about: { title: 'Um SVEF' },
  board: { title: 'Stjórn SVEF' },
  bylaws: {
    title: 'Lög SVEF',
    process: {
      heading: 'Að leggja til breytingu',
      repoLead: 'Lögin eru geymd í opnu GitHub-safni:',
      howTo:
        'Viltu leggja til breytingu? Opnaðu pull request þar, eða sendu okkur tölvupóst á',
      howToEnd: 'ef það hentar betur.',
      meeting:
        'Tillögur eru teknar fyrir á næsta aðalfundi. Sé breytingin brýn má boða til aukaaðalfundar um hana.',
      article8:
        'Samkvæmt 8. gr. þarf samþykki 2/3 hluta atkvæða, og tillögur þurfa að liggja fyrir til skoðunar fyrir félagsmenn áður en fundurinn er haldinn.',
    },
  },
  contact: {
    title: 'Hafa samband',
    lead: 'Spurningar um félagsaðild, viðburði eða vefverðlaunin? Sendu okkur línu.',
    directHeading: 'Beint samband',
  },
  submissions: {
    title: 'Innsendingar',
    lead: 'Sendu inn verkefni í Íslensku vefverðlaunin {year}. Hér finnur þú flokkana, verðskrána og helstu dagsetningar.',
    categoriesLead:
      'Hægt er að senda sama verkefni í fleiri en einn flokk. Snemmskráningarverð er {percent}% lægra og fæst með því að senda inn fyrir lok snemmskráningar.',
    needTitle: 'Þetta þarftu að hafa við höndina',
    need: [
      { item: 'Hlekk á vefinn eða appið.' },
      { item: 'Innskráningarupplýsingar ef verkefnið krefst innskráningar.' },
      { item: 'Mynd af verkefninu, 1080 × 1080 punktar, PNG eða JPG.' },
      {
        item: 'Kennitölu greiðanda.',
      },
    ],
    ctaTitle: 'Senda inn verkefni',
    ctaOpen:
      'Búðu til aðgang eða skráðu þig inn til að hefja innsendingu. Drög vistast sjálfkrafa.',
    ctaBefore: 'Opnað verður fyrir innsendingar {date}.',
    ctaClosed: 'Innsendingum lauk {date}.',
    juryTitle: 'Dómnefndin',
    juryText:
      'Í dómnefnd Íslensku vefverðlaunanna situr fólk úr vefbransanum. Þekkirðu einhvern sem á heima þar, eða viltu taka þátt sjálf/ur?',
  },
  feedback: {
    title: 'Ábendingar',
    lead: 'Hefurðu ábendingu, hugmynd eða spurningu? Við lesum allt sem kemur inn.',
    heading: 'Segðu okkur',
    subjects: [
      { subject: 'general', label: 'Almennt um SVEF' },
      { subject: 'awards', label: 'Íslensku vefverðlaunin' },
      { subject: 'other', label: 'Annað' },
    ],
  },
  talk: {
    title: 'Bjóða fram erindi',
    lead: 'Viltu halda erindi á viðburði hjá SVEF? Segðu okkur frá því. Við höfum samband.',
    heading: 'Segðu okkur frá erindinu',
    intro:
      'Við förum yfir allar tillögur og höfum samband ef erindið passar inn í dagskrána.',
  },
  jury: {
    title: 'Tilnefning í dómnefnd',
    lead:
      'Dómnefnd Íslensku vefverðlaunanna er skipuð fólki úr vefiðnaðinum og valin upp á nýtt á hverju ári. Hér geturðu tilnefnt þig eða einhvern annan, og séð hvað felst í því að sitja í dómnefnd.',
    sections: sections([
      { h2: 'Dómnefndin' },
      'Í dómnefnd sitja 13–15 manns úr ólíkum áttum vefiðnaðarins, með ólíka sérþekkingu. Stjórn SVEF skipar nýja dómnefnd á hverju ári, bæði úr tilnefningum og eftir eigin leit.',
      { h2: 'Hvað felst í þessu?' },
      'Dómnefndin starfar frá byrjun febrúar og fram í byrjun mars 2027. Samtals eru þetta um það bil tveir dagar af fundum, auk tímans sem fer í að skoða innsendingar á eigin vegum.',
      {
        ul: [
          'Fundirnir eru haldnir í Reykjavík og þú þarft að mæta á staðinn. Það er skilyrði: ekki er hægt að taka þátt í fjarfundi.',
          'Dómnefndin kemur sér sjálf saman um nákvæma fundardaga og getur skipt þeim í fleiri og styttri fundi.',
          'Fundað er á íslensku eða ensku, eftir því hverjir sitja í dómnefndinni.',
        ],
      },
      { h2: 'Hvað gerir þú í dómnefnd?' },
      {
        ul: [
          'Skoðar innsenda vefi á eigin vegum áður en fundirnir hefjast.',
          'Ferð yfir vefina og dæmir þá með hinum í dómnefndinni, á staðnum.',
          'Tekur þátt í að skrifa umsagnirnar sem lesnar eru upp á verðlaunahátíðinni.',
        ],
      },
      { h2: 'Hagsmunatengsl' },
      'Vefiðnaðurinn á Íslandi er lítill og því eðlilegt að fólk í dómnefnd tengist einhverjum af vefjunum sem sendir eru inn. Tengsl útiloka engan frá dómnefnd. Ef þú tengist vef situr þú hjá í öllum flokkum sem hann er sendur inn í. Láttu vita af tengslum sem fyrst.',
      { h2: 'Trúnaður' },
      'Allt sem tengist störfum dómnefndar er trúnaðarmál fram að verðlaunahátíðinni: innsendingarnar, umræðurnar, niðurstöðurnar, og líka það að þú sitjir í dómnefnd. Stjórnin gefur heldur ekki upp hverjir voru ekki valdir.',
      { h2: 'Viðurkenning' },
      'Það er heiður að sitja í dómnefnd Íslensku vefverðlaunanna, og dómnefndarfólk fær líka eitthvað fyrir sinn snúð. Dómnefndin er kynnt á verðlaunahátíðinni og nöfnin birt í safni verðlaunanna eftir það. Ef þú vilt síður að nafnið þitt birtist geturðu beðið um það og við verðum við því, en við getum ekki lofað algjörri leynd.',
      { h2: 'Eftir tilnefninguna' },
      'Hver sem er getur tilnefnt hvern sem er, og viðkomandi þarf ekki að vita af því. Tekið er við tilnefningum til kl. 23:59 þann 1. febrúar 2027, á sama tíma og frestur til að senda inn vefi rennur út, en stjórnin byrjar að hafa samband við fólk fyrir þann tíma. Stjórnin fer yfir allar tilnefningar og hefur aðeins samband við þau sem verða valin. Tilnefningum er eytt að verðlaununum loknum.',
    ]),
    timelineTitle: 'Tímalína',
    timeline: [
      { when: '1. febrúar, kl. 23:59', what: 'Frestur til að tilnefna í dómnefnd rennur út.' },
      { when: '7. febrúar', what: 'Dómnefnd fær aðgang að innsendingum og skoðar þær á eigin vegum.' },
      { when: '12. eða 13. febrúar', what: 'Fyrsti fundur dómnefndar í Reykjavík.' },
      { when: '19. eða 20. febrúar', what: 'Annar fundur dómnefndar í Reykjavík.' },
      { when: '26. eða 27. febrúar', what: 'Aukafundur, ef þörf krefur.' },
      { when: '5. eða 6. mars', what: 'Umsagnir dómnefndar tilbúnar.' },
      { when: '19. mars', what: 'Verðlaunahátíðin. Dómnefndin kynnt.' },
    ],
    heading: 'Tilnefna í dómnefnd',
    intro:
      'Við förum yfir allar tilnefningar og höfum samband við þau sem verða fyrir valinu.',
  },
}

export const pageTextEn = {
  events: {
    title: 'Events',
    lead: 'Talks, networking and more for people in the web industry. Events are announced here and on our socials.',
  },
  news: { title: 'News', lead: 'What’s new? Here is the latest from SVEF.' },
  photos: {
    title: 'Photos',
    lead: 'Photo albums from SVEF events. Click a photo to enlarge — arrow keys move between photos, Esc closes.',
  },
  about: { title: 'About SVEF' },
  board: { title: 'The board' },
  bylaws: {
    title: 'Bylaws',
    process: {
      heading: 'Proposing a change',
      repoLead: 'The bylaws are kept in a public GitHub repository:',
      howTo: 'To propose a change, open a pull request there, or email us at',
      howToEnd: 'if that suits you better.',
      meeting:
        'Proposals are considered at the next annual general meeting. If a change is urgent, an extraordinary general meeting can be called for it.',
      article8:
        'Article 8 requires a two-thirds majority, and proposals must be available for members to read before the meeting is held.',
    },
  },
  contact: {
    title: 'Contact',
    lead: 'Questions about membership, events or the Web Awards? Drop us a line.',
    directHeading: 'Reach us directly',
  },
  submissions: {
    title: 'Submissions',
    lead: 'Submit a project to the Icelandic Web Awards {year}. Here you’ll find the categories, prices and key dates.',
    categoriesLead:
      'A project can be entered in more than one category. The early-bird price is {percent}% lower and applies when you submit before the early bird ends.',
    needTitle: 'What you will need',
    need: [
      { item: 'A link to the website or app.' },
      { item: 'Login details, if the project needs a login.' },
      { item: 'An image of the project, 1080 × 1080 pixels, PNG or JPG.' },
      {
        item: 'The payer’s kennitala (Icelandic ID number).',
      },
    ],
    ctaTitle: 'Start a submission',
    ctaOpen:
      'Create an account or sign in to start your submission. Drafts are saved automatically.',
    ctaBefore: 'Submissions open on {date}.',
    ctaClosed: 'Submissions closed on {date}.',
    juryTitle: 'The jury',
    juryText:
      'The Icelandic Web Awards jury is made up of people from the web industry. Know someone who belongs on it, or want to take part yourself?',
  },
  feedback: {
    title: 'Feedback',
    lead: 'Have a suggestion, an idea or a question? We read everything that comes in.',
    heading: 'Tell us',
    subjects: [
      { subject: 'general', label: 'SVEF in general' },
      { subject: 'awards', label: 'The Icelandic Web Awards' },
      { subject: 'other', label: 'Something else' },
    ],
  },
  talk: {
    title: 'Propose a talk',
    lead: 'Would you like to speak at an SVEF event? Tell us about it and we will be in touch.',
    heading: 'Tell us about the talk',
    intro: 'We read every proposal and will be in touch if the talk fits the programme.',
  },
  jury: {
    title: 'Nominate a juror',
    lead:
      'The jury of the Icelandic Web Awards is made up of people from the web industry and chosen anew every year. Here you can nominate yourself or someone else, and see what being on the jury involves.',
    sections: sections([
      { h2: 'The jury' },
      'The jury is 13–15 people from across the web industry, with different kinds of expertise. The SVEF board appoints a new jury every year, from nominations and from its own search.',
      { h2: "What you're signing up for" },
      'The jury works from early February into early March 2027. In total it comes to roughly a couple of days of meetings, plus the time you spend reviewing submissions on your own.',
      {
        ul: [
          'The meetings are held in Reykjavík and you need to be there in person. That is the requirement: there is no way to take part remotely.',
          'The jury agrees on the exact meeting days among themselves, and may split them into more, shorter meetings.',
          'Meetings are held in Icelandic or English, depending on who is on the jury.',
        ],
      },
      { h2: 'What a juror does' },
      {
        ul: [
          'Reviews the submitted websites independently before the meetings begin.',
          'Goes through the websites and judges them with the rest of the jury, in person.',
          "Helps write the jury's comments that are read out at the ceremony.",
        ],
      },
      { h2: 'Conflicts of interest' },
      "The Icelandic web industry is small, so it is normal for jurors to have ties to some of the websites submitted. Ties don't rule anyone out. If you have a tie to a website, you sit out every category it is entered in. Tell us about ties as early as you can.",
      { h2: 'Confidentiality' },
      "Everything to do with the jury's work is confidential until the ceremony: the submissions, the discussions, the results, and the fact that you are on the jury. The board doesn't say who wasn't selected, either.",
      { h2: 'Recognition' },
      "Being on the jury of the Icelandic Web Awards is an honor, and jurors also get something to make it worth their while. The jury is introduced at the ceremony and named in the awards archive afterwards. If you would rather not be named, you can ask and we will respect that, but we can't promise complete secrecy.",
      { h2: 'After you nominate' },
      "Anyone can nominate anyone, and the person doesn't need to know. Nominations are open until 23:59 on 1 February 2027, the same deadline as for submitting websites, but the board starts contacting people before then. The board goes through every nomination and only contacts those who are selected. Nominations are deleted after the awards.",
    ]),
    timelineTitle: 'Timeline',
    timeline: [
      { when: '1 February, 23:59', what: 'Jury nominations close.' },
      { when: '7 February', what: 'The jury gets access to the submissions and reviews them independently.' },
      { when: '12 or 13 February', what: 'First jury meeting, in Reykjavík.' },
      { when: '19 or 20 February', what: 'Second jury meeting, in Reykjavík.' },
      { when: '26 or 27 February', what: 'An extra meeting, if needed.' },
      { when: '5 or 6 March', what: "The jury's comments are due." },
      { when: '19 March', what: 'The ceremony. The jury is introduced.' },
    ],
    heading: 'Nominate someone for the jury',
    intro:
      'We go through every nomination and get in touch with the people we choose.',
  },
}

export const aboutStory: Block[] = [
  'Samtök vefiðnaðarins (SVEF) voru stofnuð árið 2005 og eru fagsamtök þeirra er starfa að vefmálum á Íslandi. Samtökin hafa það að markmiði að miðla þekkingu og efla fagleg vinnubrögð í greininni, vera samræðuvettvangur félagsmanna og andlit stéttarinnar út á við.',
]

export const aboutStoryEn: Block[] = [
  'SVEF, the Icelandic Web Industry Association, was founded in 2005 and is the professional association for people working in the web industry in Iceland. Our aim is to share knowledge and raise professional standards, create a space where members can connect and exchange ideas, and represent the industry publicly.',
]

export type FaqFixture = { question: string; answer: string }

export const faq: FaqFixture[] = [
  {
    question: 'Hver getur orðið félagi í SVEF?',
    answer:
      'Öll sem starfa við vefinn á Íslandi — forritarar, hönnuðir, markaðsfólk, verkefnastjórar, UX-fólk og nemar í greininni.',
  },
  {
    question: 'Hvað kostar aðild?',
    answer:
      'Einstaklingsaðild kostar 23.900 kr. á ári og fyrirtækjaaðild 149.000 kr. á ári.',
  },
  {
    question: 'Hvað nær fyrirtækjaaðild yfir marga?',
    answer: 'Alla starfsmenn fyrirtækisins, óháð fjölda.',
  },
  {
    question: 'Eru viðburðir frír fyrir félaga?',
    answer:
      'Já, allir viðburðir SVEF eru frír fyrir félaga nema Íslensku vefverðlaunin, þar sem félagar fá 20% afslátt.',
  },
  {
    question: 'Hvenær eru Íslensku vefverðlaunin haldin?',
    answer: 'Vefverðlaunin 2026 verða afhent 19. mars 2027.',
  },
  {
    question: 'Hvernig sendi ég inn vef í keppnina?',
    answer:
      'Innsendingar opna í ágúst og loka 10. október. Innsendingarform er á síðu vefverðlaunanna.',
  },
  {
    question: 'Hvað kostar að senda inn?',
    answer: 'Verð fer eftir flokki. Félagar fá 20% afslátt af öllum innsendingum.',
  },
  {
    question: 'Hverjir sitja í dómnefnd?',
    answer:
      'Fagfólk úr greininni sem stjórn skipar árlega. Dómnefndarfólk má ekki dæma verkefni sem það kom að.',
  },
  {
    question: 'Get ég sent inn vef sem ég vann fyrir erlendan viðskiptavin?',
    answer: 'Já, ef verkefnið var unnið af teymi sem starfar á Íslandi.',
  },
  {
    question: 'Hvernig kemst ég í stjórn?',
    answer: 'Stjórn er kosin á aðalfundi í maí. Öll félög geta boðið sig fram.',
  },
  {
    question: 'Hvað er Klúðurkvöld?',
    answer:
      'Afslappað kvöld þar sem fólk segir frá mistökum í verkefnum — og hvað það lærði af þeim.',
  },
  {
    question: 'Haldið þið viðburði utan Reykjavíkur?',
    answer: 'Já, við stefnum á að minnsta kosti tvo viðburði á landsbyggðinni á ári.',
  },
  {
    question: 'Get ég sagt upp aðild?',
    answer: 'Já, sendu okkur póst á svef@svef.is og aðild fellur niður við lok tímabils.',
  },
  {
    question: 'Hvernig fæ ég myndir af viðburði?',
    answer:
      'Allar myndir eru birtar í myndasafninu og má nota með merkingu um ljósmyndara.',
  },
]

export type PressFixture = { title: string; outlet: string; url?: string; date?: string }

/**
 * The three press mentions the export's "Fjölmiðlar" list shows, verbatim.
 *
 * The export draws every row as `href="#"`, so it carries headline and outlet
 * but no URL — the same situation as the footer's social icons, and handled the
 * same way: the fixtures transcribe what the design has rather than inventing
 * links to RÚV, Vísir and Kjarninn that may not exist. `url` is optional in the
 * model and the page renders an unlinked row without it, so the section is
 * exercised as it will look once real links are entered.
 */
export const press: PressFixture[] = [
  { title: 'Vefur ársins 2025 valinn í Hörpu', outlet: 'RÚV', date: '2025-03-01T12:00:00.000Z' },
  { title: 'Aðgengi á íslenskum vefjum batnar hægt', outlet: 'Vísir', date: '2025-01-01T12:00:00.000Z' },
  { title: 'Ný stjórn tekin við hjá SVEF', outlet: 'Kjarninn', date: '2024-10-01T12:00:00.000Z' },
]

export type StatFixture = { value: string; label: string; labelEn: string }

/** The export's About figures row: founded, members, board members. */
export const aboutStats: StatFixture[] = [
  { value: '2005', label: 'Stofnað', labelEn: 'Founded' },
  { value: '300', label: 'Félagar', labelEn: 'Members' },
  { value: '6', label: 'Í stjórn', labelEn: 'On the board' },
]

export type TierFixture = {
  name: string
  priceISK: number
  benefits: string[]
  featured?: boolean
  ctaLabel: string
}

export const membership = {
  intro:
    'Félagar komast frítt á viðburði SVEF, fá afslátt af vefverðlaununum og styðja við faglegt starf í greininni.',
  signupCtaLabel: 'Sækja um aðild',
  tiers: [
    {
      name: 'Einstaklingsaðild',
      priceISK: 23900,
      ctaLabel: 'Skrá mig',
      benefits: [
        'Frítt á alla viðburði SVEF (nema vefverðlaunin)',
        '20% afsláttur af miðum á Íslensku vefverðlaunin',
        'Aðgangur að samfélagi og póstlista félagsmanna',
      ],
    },
    {
      name: 'Fyrirtækjaaðild',
      priceISK: 149000,
      // The export draws this tier on the light panel with the yellow block.
      featured: true,
      ctaLabel: 'Skrá fyrirtæki',
      benefits: [
        'Nær yfir alla starfsmenn fyrirtækisins',
        'Frítt á viðburði SVEF',
        '20% afsláttur af innsendingum og miðum',
        '5 frímiðar á Íslensku vefverðlaunin',
        'Forgangur á viðburði með takmarkað sæti',
      ],
    },
  ] satisfies TierFixture[],
}

/**
 * The English membership copy.
 *
 * Every other global is seeded in Icelandic only and lets Payload's field-level
 * fallback show Icelandic on `/en`, behind the translation note. Membership is
 * the exception because the English copy already exists — it was written into
 * the page as a literal before the page read Payload, and moving the page onto
 * the CMS should not lose it. It is keyed positionally against
 * `membership.tiers`, so a tier added above must be added here too; the
 * fixtures test asserts the two stay the same length.
 */
export const membershipEn = {
  intro:
    'Members get into SVEF events free, get a discount on the Web Awards and support professional work in the industry.',
  signupCtaLabel: 'Apply for membership',
  tiers: [
    {
      name: 'Individual',
      ctaLabel: 'Sign me up',
      benefits: [
        'Free entry to all SVEF events (except the Web Awards)',
        '20% off Icelandic Web Awards tickets',
        'Access to the members’ community and mailing list',
      ],
    },
    {
      name: 'Company',
      ctaLabel: 'Register a company',
      benefits: [
        'Covers every employee of the company',
        'Free entry to SVEF events',
        '20% off submissions and tickets',
        '5 free Icelandic Web Awards tickets',
        'Priority access to events with limited seats',
      ],
    },
  ],
}

/**
 * The awards page's lead paragraph.
 *
 * One paragraph, not two. The export's second sentence — the ceremony date,
 * the submission deadline and the ticket on-sale date — is what the ceremony
 * block directly below now renders, from the 2026 edition's own fields. Leaving
 * it here too would print the same three facts twice on one screen, and would
 * mean an editor who moved the ceremony had to remember to edit prose as well
 * as the date.
 */
export const awardsIntro: Block[] = [
  'Árleg verðlaun SVEF fyrir framúrskarandi vefi, öpp og stafrænar lausnir. Dómnefnd fagfólks metur innsendingar í 13 flokkum — og verðlaunin eru afhent 19. mars 2027.',
]

/**
 * The English lead.
 *
 * Not a translation written here: this is the sentence `vefverdlaunin/page.tsx`
 * carried as a literal before the page was wired to Payload, moved into the
 * fixture with the Icelandic it sat beside. Seeding the Icelandic alone would
 * have left an English reader with an Icelandic lead *and* a page-level
 * "English copy is not available yet" note on a page whose heading, eyebrow,
 * thirteen categories and ceremony block are all in English — a true statement
 * about one field and an untrue one about the page. Same reasoning as the
 * English category names: switching the source of truth should not be a
 * downgrade for anyone.
 */
export const awardsIntroEn: Block[] = [
  "SVEF's annual awards for outstanding websites, apps and digital solutions. A jury of professionals judges entries across 13 categories — and the awards are presented on 19 March 2027.",
]
