export type ExploreCategory = 'All' | 'Restaurant' | 'Cafe' | 'Retail' | 'Upcoming';

export interface ExploreSample {
  slug: string;
  code: string;
  title: string;
  industry: Exclude<ExploreCategory, 'All' | 'Upcoming'> | 'Planned';
  tagline: string;
  description: string;
  palette: string[];
  stack: string[];
  demoUrl: string | null;
  previewImage?: string;
  status: 'live' | 'planned';
}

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
    stack: ['Lenis', 'Motion', 'Sticky Deck', 'Reservation Flow'],
    demoUrl: '/explore/osteria-nocturne/',
    previewImage: '/explore/osteria-nocturne/images/hero-hearth.jpg',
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
    stack: ['Lenis', 'Three.js', 'Pour Scroll', '3D Book Flip'],
    demoUrl: '/explore/kissa-roastery/',
    previewImage: '/explore/kissa-roastery/images/cafe-hero.jpg',
    status: 'live',
  },
  {
    slug: 'cloud-cafe',
    code: 'DEMO-02B',
    title: 'The Cloud Café',
    industry: 'Cafe',
    tagline: 'Two-Ink Pour & Stoneware Experience',
    description:
      'Playful screenprint craft meets interactive coffee culture—sip, sketch, and order your roast.',
    palette: ['#EFE4CD', '#0D0D0D', '#F4A150'],
    stack: ['SVG Optical Mask', 'Three.js', 'Canvas Draw', 'Lenis'],
    demoUrl: '/explore/cloud-cafe/',
    previewImage: '/explore/cloud-cafe/images/cloud-counter.jpg',
    status: 'live',
  },
  {
    slug: 'atelier-objects',
    code: 'DEMO-03',
    title: 'ATELIER OBJECTS',
    industry: 'Retail',
    tagline: 'Industrial Carry, Lighting & Studio Apparel',
    description:
      'Architectural lighting, carry, and apparel presented in a tactile, gallery-grade storefront.',
    palette: ['#FFFFFF', '#F6F6F6', '#0C0C0C'],
    stack: ['Lenis', 'GSAP ScrollTrigger', '3D Ring Carousel', 'E-Commerce'],
    demoUrl: '/explore/atelier-objects/',
    previewImage: '/explore/atelier-objects/images/obj-lamp.jpg',
    status: 'live',
  },
  {
    slug: 'elena-vance',
    code: 'QUEUE-04',
    title: 'Elena Vance — Personal Site',
    industry: 'Planned',
    tagline: 'Executive Advisor, Author & Speaker',
    description:
      'Quiet editorial authority for an advisor, author, and keynote speaker.',
    palette: ['#F3F2EE', '#1C232B', '#2E5A44'],
    stack: ['Editorial Typography', 'Essays Reader', 'Booking'],
    demoUrl: null,
    status: 'planned',
  },
  {
    slug: 'signal-weekly',
    code: 'QUEUE-05',
    title: 'SIGNAL WEEKLY — Newsletter',
    industry: 'Planned',
    tagline: 'Independent Tech & Culture Publication',
    description:
      'Crisp broadsheet publishing built for fast reading and loyal subscribers.',
    palette: ['#FBF9F5', '#121212', '#1D4ED8'],
    stack: ['Issue Reader', 'Archive Search', 'Subscribe Flow'],
    demoUrl: null,
    status: 'planned',
  },
  {
    slug: 'form-studio',
    code: 'QUEUE-06',
    title: 'FORM STUDIO — Fitness & Pilates',
    industry: 'Planned',
    tagline: 'Boutique Movement & Recovery Club',
    description:
      'Calm, sculptural movement and effortless class booking for a modern studio.',
    palette: ['#121212', '#EAE8E3', '#D4A373'],
    stack: ['Class Timetable', 'Trial Booking', 'Kinetic Motion'],
    demoUrl: null,
    status: 'planned',
  },
  {
    slug: 'verdant-clinic',
    code: 'QUEUE-07',
    title: 'VERDANT CLINIC — Dental & Wellness',
    industry: 'Planned',
    tagline: 'Modern Patient-First Care Practice',
    description:
      'Warm, reassuring digital care that makes booking a visit feel calm and human.',
    palette: ['#F6F8F5', '#1B3B2B', '#84A98C'],
    stack: ['Appointment Flow', 'Treatment Guide', 'Accessible UI'],
    demoUrl: null,
    status: 'planned',
  },
  {
    slug: 'apex-detailing',
    code: 'QUEUE-08',
    title: 'APEX DETAILING — Local Services',
    industry: 'Planned',
    tagline: 'Ceramic Coating & Paint Protection',
    description:
      'Precision automotive craft showcased with dramatic before-and-after clarity.',
    palette: ['#0B0B0C', '#F5F5F7', '#E11D48'],
    stack: ['Quote Calculator', 'Before / After', 'Booking'],
    demoUrl: null,
    status: 'planned',
  },
  {
    slug: 'pulseflow',
    code: 'QUEUE-09',
    title: 'PULSEFLOW — B2B AI SaaS',
    industry: 'Planned',
    tagline: 'Workflow Intelligence Platform',
    description:
      'Clean, high-trust product storytelling that turns complex AI workflows into clarity.',
    palette: ['#09090B', '#FAFAFA', '#6366F1'],
    stack: ['Interactive Demo', 'Pricing Toggle', 'SaaS Funnel'],
    demoUrl: null,
    status: 'planned',
  },
];
