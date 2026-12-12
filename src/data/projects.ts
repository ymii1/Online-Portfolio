export interface ProjectMission {
  id: string;
  arcanaNumeral: '0' | 'I' | 'II' | 'III' | 'IV';
  arcanaName: string;
  codename: string;
  rank: 'S-RANK' | 'A-RANK';
  status: 'CLEARED';
  target: string;
  title: string;
  role: string;
  briefing: string;
  objectives: string[];
  techStack: string[];
  image?: string;
  githubUrl: string;
  liveDemoUrl: string;
}

export const PROJECTS: ProjectMission[] = [
  {
    id: 'printpro',
    arcanaNumeral: '0',
    arcanaName: 'THE FOOL',
    codename: 'OP // CHROMATIC PRESS',
    rank: 'S-RANK',
    status: 'CLEARED',
    target: 'Custom Print Production & Storefront Ops',
    title: 'PrintPro',
    role: 'Full-Stack & Brand Systems',
    briefing:
      'End-to-end digital storefront and order workflow engineered for custom print production.',
    objectives: [
      'Streamlined custom job intake and asset handoff',
      'Structured order-state tracking across customer and admin views',
      'Cohesive brand visuals and responsive layout architecture',
    ],
    techStack: ['PHP', 'JavaScript', 'HTML/CSS', 'MySQL'],
    image: './PrintProSS.png',
    githubUrl: 'https://github.com/Haru0117/printpro',
    liveDemoUrl: 'https://github.com/Haru0117/printpro',
  },
  {
    id: 'iskonek-sis',
    arcanaNumeral: 'I',
    arcanaName: 'THE MAGICIAN',
    codename: 'OP // VELVET ARCHIVE',
    rank: 'S-RANK',
    status: 'CLEARED',
    target: 'Campus Enrollment & Academic Records',
    title: 'ISKOnek SIS',
    role: 'Backend & Database Architect',
    briefing:
      'Role-based Student Information System unifying enrollment, records, and academic workflows.',
    objectives: [
      'Role-based access control for students, faculty, and admins',
      'Normalized relational schemas for grades, payments, and schedules',
      'Automated validation checks across academic records',
    ],
    techStack: ['Java', 'PHP', 'MySQL', 'JavaScript', 'HTML/CSS'],
    githubUrl: 'https://github.com/riyakko/Iskonek',
    liveDemoUrl: 'https://github.com/riyakko/Iskonek',
  },
  {
    id: 'growbit',
    arcanaNumeral: 'II',
    arcanaName: 'THE HIGH PRIESTESS',
    codename: 'OP // SOCIAL STAT ENGINE',
    rank: 'A-RANK',
    status: 'CLEARED',
    target: 'Daily Habit Loops & Streak Analytics',
    title: 'GrowBit',
    role: 'Full-Stack Developer',
    briefing:
      'Gamified habit and personal-growth tracker built around daily streaks and measurable progress.',
    objectives: [
      'Daily check-in loops and automated streak counters',
      'Visual consistency progress indicators',
      'Fast state persistence across sessions',
    ],
    techStack: ['JavaScript', 'HTML/CSS', 'PHP', 'MySQL'],
    image: './GrowbitSS.png',
    githubUrl: 'https://github.com/shawnlauren/GrowBit',
    liveDemoUrl: 'https://github.com/shawnlauren/GrowBit',
  },
  {
    id: 'fitfuel',
    arcanaNumeral: 'III',
    arcanaName: 'THE EMPRESS',
    codename: 'OP // VITALITY PROTOCOL',
    rank: 'A-RANK',
    status: 'CLEARED',
    target: 'Daily Nutrition & Training Consistency',
    title: 'FitFuel',
    role: 'Full-Stack Developer',
    briefing:
      'Nutrition and workout companion engineered for fast calorie logging and training consistency.',
    objectives: [
      'Quick meal and macro logging against daily targets',
      'Modular workout routines with completion feedback',
      'Mobile-friendly ergonomics for everyday tracking',
    ],
    techStack: ['JavaScript', 'PHP', 'HTML/CSS', 'MySQL'],
    image: './FitFuelSS.png',
    githubUrl: 'https://github.com/ymii1/FitFuel',
    liveDemoUrl: 'https://github.com/ymii1/FitFuel',
  },
  {
    id: 'quickcart',
    arcanaNumeral: 'IV',
    arcanaName: 'THE EMPEROR',
    codename: 'OP // PHANTOM CHECKOUT',
    rank: 'A-RANK',
    status: 'CLEARED',
    target: 'Online Grocery Storefront & Cart Ops',
    title: 'QuickCart',
    role: 'Full-Stack & UI Developer',
    briefing:
      'Agile online grocery storefront with category browsing, search, favorites, dark mode, and a reactive checkout cart.',
    objectives: [
      'Instant catalog search and multi-category grocery filtering',
      'Reactive cart mutations, saved favorites, and live order totals',
      'Clean responsive storefront UX with dark mode and interactive Live Demo',
    ],
    techStack: ['JavaScript', 'PHP', 'MySQL', 'HTML/CSS'],
    image: './QuickCartSS.png',
    githubUrl: 'https://github.com/ymii1',
    liveDemoUrl: 'https://quickcartapp.vercel.app/',
  },
];
