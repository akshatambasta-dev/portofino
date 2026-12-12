export type ExploreCategory =
  | 'All'
  | 'Restaurant'
  | 'Cafe'
  | 'Retail'
  | 'Editorial'
  | 'Fitness'
  | 'Trades';

export interface ExploreSample {
  slug: string;
  code: string;
  title: string;
  industry: Exclude<ExploreCategory, 'All'>;
  tagline: string;
  description: string;
  palette: string[];
  stack: string[];
  demoUrl: string;
  previewImage: string;
  status: 'live';
}

// Sequence: 1, 3, 6, 7, 2, 5, 8, (4)
export const EXPLORE_SAMPLES: ExploreSample[] = [
  {
    slug: 'osteria-nocturne',
    code: 'DEMO-01',
    title: 'Osteria Nocturne',
    industry: 'Restaurant',
    tagline: 'Wood-Fired Italian Bistro & Wine Bar',
    description:
      'Candlelit wood-fired dining brought to life with tactile menus and effortless table booking.',
    palette: ['#14110F', '#F4EFE6', '#C89B54'],
    stack: [],
    demoUrl: '/explore/osteria-nocturne/',
    previewImage: '/explore/osteria-nocturne/images/hero-hearth.jpg',
    status: 'live',
  },
  {
    slug: 'cloud-cafe',
    code: 'DEMO-03',
    title: 'The Cloud Café',
    industry: 'Cafe',
    tagline: 'Two-Ink Pour & Stoneware Experience',
    description:
      'Playful screenprint craft meets interactive coffee culture—sip, sketch, and order your roast.',
    palette: ['#EFE4CD', '#0D0D0D', '#F4A150'],
    stack: [],
    demoUrl: '/explore/cloud-cafe/',
    previewImage: '/explore/cloud-cafe/images/cloud-counter.jpg',
    status: 'live',
  },
  {
    slug: 'signal-weekly',
    code: 'DEMO-06',
    title: 'SIGNAL WEEKLY',
    industry: 'Editorial',
    tagline: 'Independent Tech, Craft & Capital Dispatch',
    description:
      'Crisp Sunday dispatches with detachable archive tickets and distraction-free reading.',
    palette: ['#F3F2EE', '#1C232B', '#2E5A44'],
    stack: [],
    demoUrl: '/explore/signal-weekly/',
    previewImage: '/explore/signal-weekly/images/cover-atrium.jpg',
    status: 'live',
  },
  {
    slug: 'form-studio',
    code: 'DEMO-07',
    title: 'FORM STUDIO',
    industry: 'Fitness',
    tagline: 'Reformer Pilates, Heated Vinyasa & Mobility',
    description:
      'Pop-editorial movement rooms with live timetable filtering and guided breath recovery.',
    palette: ['#5BC0DE', '#EFECE3', '#F2447A', '#DDF247'],
    stack: [],
    demoUrl: '/explore/form-studio/',
    previewImage: '/explore/form-studio/images/form-reformer.jpg',
    status: 'live',
  },
  {
    slug: 'kissa-roastery',
    code: 'DEMO-02',
    title: 'Kissa Roastery',
    industry: 'Cafe',
    tagline: 'Specialty Coffee & Artisanal Bakery',
    description:
      'A sunlit specialty roastery where every pour, origin story, and pastry feels warm and unhurried.',
    palette: ['#FAF6F0', '#2C1E16', '#C46D45', '#6B7F5E'],
    stack: [],
    demoUrl: '/explore/kissa-roastery/',
    previewImage: '/explore/kissa-roastery/images/cafe-hero.jpg',
    status: 'live',
  },
  {
    slug: 'atelier-objects',
    code: 'DEMO-04',
    title: 'ATELIER OBJECTS',
    industry: 'Retail',
    tagline: 'Industrial Carry, Lighting & Studio Apparel',
    description:
      'Architectural lighting, carry, and apparel presented in a tactile, gallery-grade storefront.',
    palette: ['#FFFFFF', '#F6F6F6', '#0C0C0C'],
    stack: [],
    demoUrl: '/explore/atelier-objects/',
    previewImage: '/explore/atelier-objects/images/obj-lamp.jpg',
    status: 'live',
  },
  {
    slug: 'elena-vance',
    code: 'DEMO-05',
    title: 'Elena Vance',
    industry: 'Editorial',
    tagline: 'Executive Advisor, Author & Speaker',
    description:
      'Quiet editorial authority for a founder advisor, essayist, and keynote speaker.',
    palette: ['#F3F2EE', '#1C232B', '#2E5A44'],
    stack: [],
    demoUrl: '/explore/elena-vance/',
    previewImage: '/explore/elena-vance/images/elena-portrait.jpg',
    status: 'live',
  },
  {
    slug: 'apex-detailing',
    code: 'DEMO-08',
    title: 'APEX DETAILING',
    industry: 'Trades',
    tagline: 'Paint Correction, 9H Ceramic & PPF Armor',
    description:
      'Precision bay craftsmanship with interactive before-and-after gloss inspection and live quotes.',
    palette: ['#0A0B0D', '#121418', '#F5B754'],
    stack: [],
    demoUrl: '/explore/apex-detailing/',
    previewImage: '/explore/apex-detailing/images/apex-hero-porsche.jpg',
    status: 'live',
  },
];
