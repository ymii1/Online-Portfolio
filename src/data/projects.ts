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
  githubUrl?: string;
  liveDemoUrl?: string;
}

export const PROJECTS: ProjectMission[] = [
  {
    id: 'printpro',
    arcanaNumeral: '0',
    arcanaName: 'THE FOOL',
    codename: 'OP // CHROMATIC PRESS',
    rank: 'S-RANK',
    status: 'CLEARED',
    target: 'B2B Commercial Print Operations',
    title: 'PrintPro — B2B Commercial Print Order Management System',
    role: 'Full-Stack & Backend Systems',
    briefing:
      'Full-stack B2B commercial print ordering and production platform featuring a dynamic tiered quote calculator, proof upload & client approval workflow, printable job tickets, client credits/subscriptions, and a role-based admin analytics dashboard.',
    objectives: [
      'Dynamic tiered quote calculator and RESTful JSON API powered by PHP (PDO) & MySQL',
      'Proof upload, client approval workflow, and printable production job tickets',
      'Client credits/subscriptions and role-based Chart.js admin analytics dashboard',
    ],
    techStack: ['PHP (PDO)', 'MySQL', 'JavaScript', 'Bootstrap 5', 'Chart.js', 'RESTful JSON API'],
    image: './PrintProSS.webp',
    githubUrl: 'https://github.com/ymii1/PrintPro',
    liveDemoUrl: 'http://printproshop.onlinewebshop.net',
  },
  {
    id: 'quickcart',
    arcanaNumeral: 'I',
    arcanaName: 'THE MAGICIAN',
    codename: 'OP // PHANTOM CHECKOUT',
    rank: 'S-RANK',
    status: 'CLEARED',
    target: 'Online Grocery Storefront & Delivery Ops',
    title: 'QuickCart — Online Grocery Storefront & Delivery App',
    role: 'Full-Stack & UI Developer',
    briefing:
      'Decoupled full-stack online grocery platform where shoppers browse products across categories, set delivery addresses, manage favorites and reactive cart totals, receive order alerts, and track grocery deliveries in one place.',
    objectives: [
      'Decoupled React + Vite frontend deployed on Vercel connected to a hosted REST API backend on Render',
      'Instant search, multi-category grocery filtering, delivery address picker, and saved favorites',
      'Reactive cart & checkout state, order alerts, light/dark mode, and one-click interactive Live Demo',
    ],
    techStack: ['React', 'Vite', 'Tailwind CSS', 'JavaScript', 'REST API', 'Vercel & Render'],
    image: './QuickCartSS.webp',
    liveDemoUrl: 'https://quickcartapp.vercel.app/',
  },
  {
    id: 'fitfuel',
    arcanaNumeral: 'II',
    arcanaName: 'THE HIGH PRIESTESS',
    codename: 'OP // VITALITY PROTOCOL',
    rank: 'S-RANK',
    status: 'CLEARED',
    target: 'Daily Nutrition & Training Consistency',
    title: 'FitFuel',
    role: 'Solo Full-Stack Developer',
    briefing:
      'Nutrition and workout companion engineered for fast calorie logging, healthier meal suggestions, and daily training consistency.',
    objectives: [
      'Quick meal and macro logging against daily calorie targets',
      'Modular workout routines with completion feedback',
      'Mobile-friendly ergonomics deployed live on GitHub Pages',
    ],
    techStack: ['JavaScript', 'PHP', 'HTML/CSS', 'MySQL'],
    image: './FitFuelSS.webp',
    githubUrl: 'https://github.com/ymii1/FitFuel',
    liveDemoUrl: 'https://ymii1.github.io/FitFuel/',
  },
  {
    id: 'iskonek-sis',
    arcanaNumeral: 'III',
    arcanaName: 'THE EMPRESS',
    codename: 'OP // VELVET ARCHIVE',
    rank: 'A-RANK',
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
  },
  {
    id: 'growbit',
    arcanaNumeral: 'IV',
    arcanaName: 'THE EMPEROR',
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
    image: './GrowbitSS.webp',
    githubUrl: 'https://github.com/shawnlauren/GrowBit',
  },
];
