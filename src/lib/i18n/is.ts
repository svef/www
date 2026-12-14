// Icelandic UI microcopy. Page content comes from Payload (localized); this is
// only the chrome the app renders itself.
export const is = {
  languageName: 'Íslenska',
  // Sits on the language toggle, which is shown in the current locale and names
  // the locale it switches to.
  switchLanguage: 'Skipta yfir í ensku',
  skipToContent: 'Fara beint í efni',
  // Accessible name for the close button of a dialog (the photo lightbox).
  close: 'Loka',
    forms: {
      writeHeading: 'Heyrðu í okkur',
      optional: 'valfrjálst',
      required: 'nauðsynlegt',
      steps: {
        about: 'Um þig',
        talk: 'Erindið',
        send: 'Senda',
      },
      sending: 'Sendi…',
      errors: {
        required: 'Þetta þarf að fylla út.',
        invalid: 'Þetta netfang lítur ekki rétt út.',
        tooLong: 'Þetta er of langt.',
        invalidLink: 'Þetta lítur ekki út eins og vefslóð.',
        mustConfirm: 'Hakaðu við til að staðfesta.',
        sendFailed:
          'Ekki tókst að senda skilaboðin. Reyndu aftur eftir smástund eða sendu okkur tölvupóst beint.',
        summary: 'Eitthvað vantar. Sjáðu reitina sem eru merktir hér fyrir neðan.',
      },
      feedback: {
        title: 'Ábendingar',
        subject: 'Hvað snýst þetta um?',
        subjectPlaceholder: 'Veldu efni',
        subjectOther: 'Um hvað snýst þetta?',
        message: 'Ábendingin',
        name: 'Nafn',
        email: 'Netfang',
        contactHint: 'Nafn og netfang eru valfrjáls, en hjálpa okkur að svara þér.',
        submit: 'Senda ábendingu',
        successTitle: 'Takk fyrir ábendinguna!',
        successBody: 'Við höfum fengið hana. Ef þú skildir eftir netfang heyrum við í þér ef þörf krefur.',
      },
      talk: {
        title: 'Bjóða fram erindi',
        name: 'Nafn',
        email: 'Netfang',
        topicsLegend: 'Hvaða efni snertir erindið?',
        topicsHint: 'Veldu eins marga flokka og eiga við.',
        proposedTitle: 'Tillaga að titli erindisins',
        summary: 'Um hvað fjallar erindið?',
        summaryHint: 'Nokkrar línur duga, nóg til að við áttum okkur á efninu.',
        notes: 'Eitthvað fleira sem við ættum að vita?',
        notesHint: 'Til dæmis hvenær þér hentar, hversu langt erindið er, eða hvort þú hefur haldið það áður.',
        submit: 'Senda erindi',
        successTitle: 'Takk fyrir!',
        successBody: 'Við höfum fengið erindið og heyrum í þér.',
        topics: {
          development: 'Þróun',
          design: 'Hönnun',
          ux: 'Notendaupplifun',
          accessibility: 'Aðgengi',
          ai: 'Gervigreind',
          'project-management': 'Verkefnastjórnun',
          content: 'Efnistök og texti',
          marketing: 'Markaðsmál',
          security: 'Öryggi',
          infrastructure: 'Innviðir og rekstur',
          data: 'Gögn og mælingar',
          other: 'Annað',
        },
      },
      jury: {
        title: 'Tilnefning í dómnefnd',
        kindLegend: 'Hvern viltu tilnefna?',
        kinds: { self: 'Sjálfa/n mig', other: 'Einhvern annan' },
        nomineeStep: { self: 'Um þig', other: 'Um viðkomandi' },
        nomineeName: 'Nafn',
        nomineeEmail: 'Netfang',
        nomineeEmailHint: 'Ef þú ert með það.',
        workplace: 'Vinnustaður og starf',
        link: 'Vefsíða eða LinkedIn',
        linkHint: 'Tengill sem segir okkur meira um störfin.',
        expertiseLegend: 'Sérsvið',
        expertiseHint: 'Veldu þau svið sem eiga við.',
        expertiseOther: 'Hvaða sérsvið?',
        ties: 'Tengsl við fyrirtæki eða vefi sem líklegt er að taki þátt',
        tiesHint: {
          self: 'Til dæmis vinnustaður, viðskiptavinir eða vefir sem þú hefur unnið að. Tengsl útiloka engan, en hjálpa okkur að setja dómnefndina saman.',
          other: 'Til dæmis vinnustaður, viðskiptavinir eða vefir sem viðkomandi hefur unnið að, ef þú veist af þeim. Tengsl útiloka engan, en hjálpa okkur að setja dómnefndina saman.',
        },
        canAttend: 'Ég get mætt á fundi dómnefndar í Reykjavík í febrúar',
        canAttendHint: 'Dómnefndin fundar á staðnum og ekki er hægt að taka þátt í fjarfundi.',
        reason: { self: 'Segðu okkur frá þér', other: 'Af hverju á viðkomandi heima í dómnefnd?' },
        reasonHint: 'Reynsla, sérþekking, verkefni. Nokkrar línur duga.',
        nominatorStep: 'Um þig',
        nominatorHint: 'Svo við getum haft samband ef spurningar vakna.',
        nominatorName: 'Nafnið þitt',
        nominatorEmail: 'Netfangið þitt',
        informed: 'Viðkomandi veit af tilnefningunni',
        submit: 'Senda tilnefningu',
        successTitle: 'Takk fyrir tilnefninguna!',
        successBody:
          'Stjórn SVEF fer yfir allar tilnefningar og hefur aðeins samband við þau sem verða valin í dómnefnd. Tilnefningum er eytt að verðlaununum loknum.',
      },
    },
  nav: {
    // Accessible name of the primary `<nav>`. The design export names it
    // "Aðalvalmynd"; it is announced to screen-reader users, so it is interface
    // copy and belongs in Icelandic like the rest of the chrome.
    primary: 'Aðalvalmynd',
    awards: 'Vefverðlaunin',
    events: 'Viðburðir',
    news: 'Fréttir',
    about: 'Um SVEF',
    membership: 'Skráning',
    contact: 'Hafa samband',
    // Visible label on the small-screen menu toggle. It is the button's whole
    // accessible name — `aria-expanded` carries the state, so the name does not
    // change when the menu opens.
    submenu: 'undirsíður',
    menu: 'Valmynd',
  },
  home: {
    /**
     * The headline on the front page's link-preview card, one entry per line. Not the page's
     * own headline (that is the `home-page` global's): the cards are drawn at build time.
     */
    cardLines: ['Félag fólksins', 'sem býr til', 'vefinn á Íslandi.'],
    /** The jury nomination button under the awards band's link, disabled until the form opens. */
    juryNominate: 'Tilnefna í dómnefnd',
    /** Its tooltip, on hover and on keyboard focus. */
    juryOpensSoon: 'Opnar fljótlega',
    // The same section when nothing is coming up: the latest events that have been.
    pastEventsTitle: 'Liðnir viðburðir',
  },
  events: {
    title: 'Viðburðir',
    nextEvent: 'Næsti viðburður',
    upcomingTitle: 'Framundan',
    pastTitle: 'Liðnir viðburðir',
    details: 'Nánar',
    aboutEvent: 'Nánar um viðburðinn',
    buyTickets: 'Kaupa miða',
    photosFromEvent: 'Myndir frá viðburði',
    photosFromLastYear: 'Myndir frá síðasta ári',
    photosTitle: 'Myndir frá viðburðinum',
    backToIndex: 'Viðburðir',
    back: 'Til baka',
    backLabel: 'Til baka í viðburði',
    moreTitle: 'Fleiri viðburðir',
    carouselLabel: 'Næstu viðburðir',
    // `{n}` is the slide's number; the dots under the events carousel.
    dotLabel: 'Viðburður {n}',
    sponsorsTitle: 'Samstarfsaðilar',
    // `{percent}` is filled in from the two prices, so the sentence cannot
    // disagree with the numbers printed beside it.
    memberDiscount: 'Félagar fá {percent}% afslátt',
    practical: {
      title: 'Hagnýtar upplýsingar',
      date: 'Dagsetning',
      time: 'Tími',
      venue: 'Staðsetning',
      openMap: 'Opna kort',
      price: 'Miðaverð',
      members: 'félagar',
      accessibility: 'Aðgengi',
      questions: 'Spurningar',
    },
    empty: {
      title: 'Engir viðburðir framundan',
      body: 'Næsti viðburður birtist hér um leið og dagsetning liggur fyrir.',
    },
  },
  news: {
    title: 'Fréttir',
    readArticle: 'Lesa fréttina',
    backToIndex: 'Fréttir',
    back: 'Til baka',
    backLabel: 'Til baka í fréttir',
    author: 'Höfundur',
    empty: {
      title: 'Engar fréttir enn',
      body: 'Hér birtast tilkynningar frá SVEF um leið og þær koma.',
    },
    share: {
      label: 'Deila',
      facebook: 'Deila á Facebook',
      x: 'Deila á X',
      linkedin: 'Deila á LinkedIn',
      copyLink: 'Afrita hlekk',
      copied: 'Hlekkur afritaður',
    },
  },
  about: {
    title: 'Um SVEF',
    boardTitle: 'Stjórn SVEF',
    // Joins a board role to the employer it belongs to: "… hjá Dacoda".
    boardCompanyPrefix: 'hjá',
    /** A board member's profile links: each icon's accessible name is `<network>: <name>`. */
    boardLinks: {
      website: 'Vefsíða',
      linkedin: 'LinkedIn',
      x: 'X',
      instagram: 'Instagram',
      tiktok: 'TikTok',
      facebook: 'Facebook',
    },
    // Shown on `/stjorn` in place of the grid when no board members are
    // recorded yet — svef/www#76. A board with no members reads as a broken
    // page, not a quiet one, so this says so rather than leaving the heading
    // over an empty grid.
    boardEmpty: {
      title: 'Engin stjórn skráð enn',
      body: 'Stjórnarmeðlimir birtast hér um leið og þeir hafa verið skráðir.',
    },
    faqTitle: 'Spurt og svarað',
    // Shown on `/spurt-og-svarad` in place of the accordion when no questions
    // are recorded yet — svef/www#76.
    faqEmpty: {
      title: 'Engar spurningar skráðar enn',
      body: 'Algengar spurningar birtast hér um leið og þær hafa verið skráðar.',
    },
    bylawsTitle: 'Lög SVEF',
    bylawsUnavailable:
      'Ekki tókst að sækja lög SVEF að svo stöddu. Lögin eru óbreytt og má lesa í heild sinni hjá upprunanum:',
    pressTitle: 'Fjölmiðlar',
    press: {
      // svef/www#76: split into title/body so this renders through the same
      // `EmptyState` component the other content sections use, instead of a
      // plain muted line.
      empty: {
        title: 'Engin umfjöllun skráð enn',
        body: 'Umfjöllun um SVEF bætist hér við eftir því sem hún birtist.',
      },
    },
    brand: {
      title: 'Merki og efni',
      mark: {
        title: 'Merkið',
        blurb:
          'Merkið er stöllótt form sem lagar sig að letrinu. Það er alltaf fjólublátt með hvítum stöfum á svörtum grunni, en formið kemur í nokkrum útgáfum.',
        primary: 'Aðalmerki',
        primaryAlt: 'SVEF merkið',
        variants: 'Útgáfur merkisins',
        download: 'Sækja merkið (SVG)',
        downloadName: 'svef-merki.svg',
      },
      files: { title: 'Fleiri skrár' },
      colours: {
        title: 'Litir',
        blurb: 'Smelltu á lit til að afrita litakóðann.',
        /** Announced politely, and shown on the swatch, after a copy. */
        copied: 'Afritað',
        /** Shown instead if the browser refused the copy. */
        copyFailed: 'Afritun tókst ekki',
        /** Appended to a swatch's accessible name. */
        copyHint: 'afrita litakóða',
      },
      type: {
        title: 'Letur',
        name: 'Roc Grotesk',
        blurb:
          'Breytilegt letur, breidd 50–150 og þykkt 100–900. Mjótt fyrir meginmál, breitt og þungt fyrir fyrirsagnir.',
        website: 'Vefurinn notar Archivo, opið letur með sömu breytilegu eiginleika.',
      },
    },
    // Marks a section that is published in Icelandic only as an editorial
    // decision — not a translation that is on its way.
    icelandicOnly: 'Íslenska eingöngu',
  },
  submissions: {
    title: 'Innsendingar',
    datesTitle: 'Dagsetningar',
    dates: {
      opens: 'Opnað fyrir innsendingar',
      earlyBird: 'Snemmskráningarverð gildir til og með',
      closes: 'Lokað fyrir innsendingar kl. 23:59',
      ceremony: 'Verðlaunahátíðin',
    },
    categoriesTitle: 'Flokkar og verð',
    categoriesLabel: 'Flokkar',
    earlyBird: 'Snemmskráning',
    regular: 'Almennt verð',
    currency: 'kr.',
    tiersTitle: 'Veldu eina stærð',
    tiersNote:
      'Verkefni getur aðeins verið í einum af þessum flokkum. Veltumörkin eru til viðmiðunar.',
    start: 'Hefja innsendingu',
    hasAccount: 'Ertu með aðgang?',
    signIn: 'Skrá inn',
    // The link in the jury box at the foot of the page; its heading and text are in the CMS.
    juryLink: 'Tilnefna í dómnefnd',
  },
  awards: {
    title: 'Íslensku vefverðlaunin',
    /**
     * "Síðan 2000 · 26. árið".
     *
     * The ordinal is the featured edition's year minus 2000, which is how the
     * design arrives at 26 for 2026. Derived rather than written down so the
     * page does not quietly claim the wrong number next November.
     */
    eyebrow: (year: number) => `Síðan 2000 · ${year - 2000}. árið`,
    categoriesTitle: 'Flokkar',
    ceremony: {
      eyebrow: (year: number) => `Hátíðin ${year}`,
      /** Fallback heading when no edition headline has been written. */
      headline: (date: string, venue: string | null) =>
        venue ? `${date} · ${venue}` : date,
      submissions: (date: string) => `Innsendingar opnar til ${date}.`,
      ticketsOnSale: (date: string) => `Miðar á hátíðina fara í sölu ${date}.`,
      submit: 'Senda inn vef',
      buyTickets: 'Kaupa miða',
    },
    archive: {
      title: 'Safn verðlaunahafa',
      /** Accessible name for the group of year buttons. */
      yearsLabel: 'Verðlaunaár',
      /** Accessible name for the grid below them: "Verðlaunahafar 2025". */
      winnersLabel: (year: number) => `Verðlaunahafar ${year}`,
      empty: {
        title: (year: number) => `Engir verðlaunahafar skráðir fyrir ${year}`,
        body: 'Verðlaunahafar fyrri ára birtast hér þegar sögulega safnið hefur verið flutt inn.',
      },
    },
    // Marks the winners archive, which is published in Icelandic only as an
    // editorial decision — not a translation that is on its way.
    icelandicOnly: 'Íslenska eingöngu',
  },
  photos: {
    title: 'Myndir',
    // Accessible-name prefix for a thumbnail: "Skoða mynd 3", or
    // "Skoða mynd: <myndatexti>" once the album has real photos.
    viewPhoto: 'Skoða mynd',
    prevPhoto: 'Fyrri mynd',
    nextPhoto: 'Næsta mynd',
    // Icelandic agrees the noun with the last digit: 1, 21, 31 … take the
    // singular, 11 does not. A function rather than two strings because no pair
    // of strings can express that rule.
    photoCount: (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'mynd' : 'myndir'}`,
    // The label on a placeholder tile ("Mynd 3"), for an album whose photos are
    // not uploaded yet.
    placeholder: 'Mynd',
    // Paging a large album: a button under the grid, and what it says is shown.
    showMore: 'Sýna fleiri myndir',
    shown: 'Sýni {shown} af {total}',
    // Read out when the lightbox moves ("Mynd 3 af 24"); the visible "3 / 24" is hidden
    // from screen readers because they would say "slash".
    counter: 'Mynd {n} af {total}',
    toEvent: 'Um viðburðinn',
    empty: {
      title: 'Engin myndasöfn enn',
      body: 'Hér birtast myndir frá viðburðum SVEF um leið og þær eru komnar í hús.',
    },
  },
  membership: {
    title: 'Skráning',
    // The design writes the fee as "23.900 kr. / ár".
    perYear: '/ ár',
    form: {
      title: 'Sækja um aðild',
      note: 'Við sendum greiðsluupplýsingar í tölvupósti innan tveggja virkra daga.',
      // Says, before anything is typed, that the button opens an email rather
      // than filing an application. The form must not imply a submission
      // channel that does not exist yet.
      emailOnly:
        'Umsóknir berast okkur í tölvupósti sem stendur. Þegar þú sendir umsóknina opnast hún tilbúin í tölvupóstforritinu þínu — hún telst ekki móttekin fyrr en þú sendir póstinn sjálf/ur.',
      name: 'Nafn',
      email: 'Netfang',
      company: 'Fyrirtæki',
      companyHint: 'Valfrjálst fyrir einstaklingsaðild',
      type: 'Tegund aðildar',
      typeIndividual: 'Einstaklingsaðild',
      typeCompany: 'Fyrirtækjaaðild',
      submit: 'Senda umsókn',
      errors: {
        summary: 'Það vantar eitthvað í umsóknina:',
        name: 'Sláðu inn nafn.',
        email: 'Sláðu inn netfang.',
        emailInvalid: 'Netfangið virðist ekki vera rétt skrifað.',
        company: 'Sláðu inn nafn fyrirtækisins.',
      },
      // Shown after the mail client has been opened. Deliberately never says
      // the application was received.
      opened:
        'Umsóknin ætti að hafa opnast í tölvupóstforritinu þínu. Hún berst okkur ekki fyrr en þú sendir póstinn.',
      fallback: 'Opnaðist ekkert? Opna umsóknina handvirkt',
      mailSubject: 'Umsókn um aðild að SVEF',
    },
  },
  footer: {
    // Accessible name of the footer's page columns, which are a `<nav>`.
    pages: 'Síður',
    aboutClub: 'Um félagið',
    rights: 'Öll réttindi áskilin',
    trophy: 'Verðlaunagripur Íslensku vefverðlaunanna',
  },
}
