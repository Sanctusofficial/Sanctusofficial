// All the words on the landing page live here, so editing copy never means
// touching layout code. Everything below is based on real facts about the set;
// keep it that way (no made-up claims, names or links).

export const SITE = {
  name: "SEES'30",
  kicker: 'Electrical & Computer Engineering · UNILAG',
  tagline: 'The class of 2030.',
  intro: 'Our events, our photos and the people who make the set what it is, in one place.',

  // Members in the SEES'30 class group chat (Nov 2026). Update when it changes.
  gcMembers: 251,

  about: {
    heading: 'Who we are',
    paragraphs: [
      "SEES'30 is the set of Electrical & Electronics and Computer Engineering students at UNILAG graduating in 2030. There are 251 of us in the class group chat, across both departments.",
      'Most of us first met in lecture halls and the GC. This site is for everything that happens outside them: the hangouts, the games, the photos and the people worth knowing.',
      "Our first event, the SEES'30 Mixer, held at HRDC on 21 November 2026. 57 of us came through, played Mystery Guest Bingo and made 325 new connections in one afternoon. We're just getting started.",
    ],
  },

  // Links shown in the footer, e.g. { label: 'Instagram', href: 'https://instagram.com/yourhandle' }.
  // Left empty until the real links are confirmed, so no made-up links go live.
  socials: [] as { label: string; href: string }[],
} as const

// Extra details for each event that are not stored in the database.
// The key is the event's slug in the `events` table.
// Date, venue, price and whether registration is open still come from the
// database, so those stay a database edit.
export type EventExtras = {
  tagline?: string
  poster?: string
  posterAlt?: string
  highlights?: string[]
}

export const EVENT_EXTRAS: Record<string, EventExtras> = {
  mixer: {
    tagline: 'Unwind after shege. Picnic, outdoor games, good music, and meet & greet.',
    poster: '/images/hero-banner.jpg',
    posterAlt:
      "SEES'30 MIXER poster: a UFO beaming green light onto the glitchy SEES'30 MIXER title, set against neon pink vaporwave graphics.",
    highlights: ['Picnic', 'Outdoor games', 'Good music', 'Meet & greet'],
  },
}
