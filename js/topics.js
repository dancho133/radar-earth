/**
 * radar. — Verified topic definitions, subtopics, and editorial scopes.
 * Plain, concise intended coverage to help visitors choose categories.
 */

export const TOPICS = [
  {
    id: 'news',
    label: 'News',
    title: 'News',
    tagline: 'Global developments, geopolitics, and macro analysis',
    scope: 'International wire reports, official diplomatic releases, regulatory changes, and analytical dispatches across major global regions.',
    coordinates: { lat: 46.2, lon: 6.14, name: 'Geneva' },
    subtopics: []
  },
  {
    id: 'ai-tech',
    label: 'AI & Tech',
    title: 'AI & Tech',
    tagline: 'Foundational models, engineering architectures, and computing systems',
    scope: 'Direct model announcements, research papers, open-source releases, and computing infrastructure developments.',
    coordinates: { lat: 37.38, lon: -122.08, name: 'Silicon Valley' },
    subtopics: []
  },
  {
    id: 'startups',
    label: 'Startups',
    title: 'Startups',
    tagline: 'Early-stage venture, company building, and product launches',
    scope: 'Accelerator batches, seed and venture funding, product introductions, and founder insights.',
    coordinates: { lat: 51.5, lon: -0.12, name: 'London' },
    subtopics: []
  },
  {
    id: 'research',
    label: 'Research',
    title: 'Research',
    tagline: 'Scientific discoveries, preprints, and open science',
    scope: 'Preprints across arXiv and bioRxiv, university research laboratories, and peer-reviewed scientific breakthroughs.',
    coordinates: { lat: 42.37, lon: -71.11, name: 'Cambridge / Boston' },
    subtopics: []
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    title: 'Opportunities',
    tagline: 'Grants, fellowships, careers, and builder competitions',
    scope: 'Curated programs, technical roles, symposiums, and builder hackathons worldwide.',
    coordinates: { lat: 35.67, lon: 139.65, name: 'Tokyo' },
    subtopics: [
      {
        id: 'programs',
        label: 'Programs',
        description: 'Fellowships, incubators, research residencies, and non-dilutive grant initiatives.'
      },
      {
        id: 'jobs',
        label: 'Jobs',
        description: 'Engineering openings, research positions, and core founding team roles.'
      },
      {
        id: 'events',
        label: 'Events',
        description: 'Technical symposiums, conferences, and builder briefings.'
      },
      {
        id: 'hackathons',
        label: 'Hackathons',
        description: 'Builder sprints, open prize challenges, and collaborative coding competitions.'
      }
    ]
  },
  {
    id: 'college',
    label: 'College',
    title: 'College',
    tagline: 'Higher education, admissions guidelines, and international scholarships',
    scope: 'University portals, admission requirements, financial aid programs, and international scholarships.',
    coordinates: { lat: 51.75, lon: -1.25, name: 'Oxford' },
    subtopics: [
      {
        id: 'universities',
        label: 'Universities',
        description: 'Institutional profiles, research faculty, and academic programs worldwide.'
      },
      {
        id: 'admissions',
        label: 'Admissions',
        description: 'Standardized testing policies, portfolio requirements, and application calendars.'
      },
      {
        id: 'scholarships',
        label: 'Scholarships',
        description: 'Need-based financial aid, merit awards, and government endowment grants.'
      }
    ]
  },
  {
    id: 'kazakhstan',
    label: 'Kazakhstan',
    title: 'Kazakhstan',
    tagline: 'Regional innovation, Astana Hub, tech ecosystem, and Central Asia',
    scope: 'Astana Hub initiatives, Digital Bridge developments, venture funding, and digital government projects across Kazakhstan and Central Asia.',
    coordinates: { lat: 51.16, lon: 71.47, name: 'Astana' },
    subtopics: []
  }
];

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id) || null;
}
