export interface ProjectMission {
  id: string;
  code: string;
  title: string;
  role: string;
  type: string;
  status: 'CLEARED' | 'ACTIVE' | 'TARGET';
  summary: string;
  overview: string;
  techStack: string[];
  features: string[];
  image?: string;
  githubUrl: string;
  liveDemoUrl?: string;
}

export const PROJECTS: ProjectMission[] = [
  {
    id: 'printpro',
    code: 'MISSION 01',
    title: 'PrintPro',
    role: 'Project Manager & Lead Analyst',
    type: 'Web Application',
    status: 'CLEARED',
    summary:
      'Full-stack web-based print order management platform with customer placement, subscriptions, and an admin dashboard.',
    overview:
      'Led a student development team end-to-end in designing and shipping a print order management platform. Defined system requirements, coordinated frontend and backend sprints, and built real-time tracking workflows to streamline fulfillment.',
    techStack: ['PHP', 'MySQL', 'HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
    features: [
      'Customer-facing print order placement with spec configuration',
      'Administrative dashboard for queue management and order status updates',
      'Subscription management and real-time order tracking pipeline',
      'End-to-end requirements documentation and sprint coordination',
    ],
    image: './PrintProSS.png',
    githubUrl: 'https://github.com/Haru0117/printpro',
    liveDemoUrl: 'https://github.com/Haru0117/printpro',
  },
  {
    id: 'iskonek-sis',
    code: 'MISSION 02',
    title: 'ISKOnek SIS',
    role: 'Backend Developer & Integration Lead',
    type: 'Desktop Application',
    status: 'CLEARED',
    summary:
      'Centralized JavaFX & MySQL Student Information System built and integrated within a 2-week sprint.',
    overview:
      'Architected the MySQL data access layer and integrated core administrative modules for a desktop Student Information System, enabling reliable real-time communication between JavaFX views and relational records.',
    techStack: ['Java', 'JavaFX', 'MySQL'],
    features: [
      'Student records management with real-time search and updates',
      'Payment transaction logging and verification workflow',
      'Class schedule allocation and student ID photo upload module',
      'Delivered end-to-end backend integration inside a 2-week sprint',
    ],
    githubUrl: 'https://github.com/riyakko/Iskonek',
    liveDemoUrl: 'https://github.com/riyakko/Iskonek',
  },
  {
    id: 'growbit',
    code: 'MISSION 03',
    title: 'GrowBit',
    role: 'Backend Developer & Integration',
    type: 'Android Application',
    status: 'CLEARED',
    summary:
      'Android habit-tracking application backed by a PHP REST API, Firebase real-time sync, and remote MySQL.',
    overview:
      'Engineered the backend logic and PHP API layer for an Android habit-tracking app where users set personal goals and build consistency through a day-streak engagement mechanic.',
    techStack: ['Android Studio', 'Java/Kotlin', 'PHP', 'MySQL', 'Firebase'],
    features: [
      'Goal definition and automated day-streak engagement tracking',
      'Custom PHP REST API bridge connecting Android to an online MySQL database',
      'Firebase integration for real-time state synchronization across sessions',
      'Structured JSON payloads and defensive API error handling',
    ],
    image: './GrowbitSS.png',
    githubUrl: 'https://github.com/shawnlauren/GrowBit',
    liveDemoUrl: 'https://github.com/shawnlauren/GrowBit',
  },
  {
    id: 'fitfuel',
    code: 'MISSION 04',
    title: 'FitFuel',
    role: 'Solo Developer',
    type: 'Web Application',
    status: 'ACTIVE',
    summary:
      'Personal nutrition and meal tracking web app built with Python (Flask) and SQLite for daily calorie insights.',
    overview:
      'Designed and built independently from Figma wireframes through backend persistence. Helps users log daily meals, track calorie budgets, and discover healthier food alternatives in a clean daily workflow.',
    techStack: ['Python (Flask)', 'SQLite', 'HTML5', 'CSS3', 'JavaScript', 'Figma'],
    features: [
      'Daily meal logging with live calorie consumed vs. remaining breakdown',
      'Healthier food alternative suggestions tailored to meal entries',
      'Lightweight Flask backend routing with SQLite database persistence',
      'Clean UI prototyped in Figma for quick everyday logging',
    ],
    image: './FitFuelSS.png',
    githubUrl: 'https://github.com/ymii1/FitFuel',
    liveDemoUrl: 'https://github.com/ymii1/FitFuel',
  },
  {
    id: 'quickcart',
    code: 'MISSION 05',
    title: 'QuickCart',
    role: 'Full-Stack Developer',
    type: 'E-Commerce Web App',
    status: 'TARGET',
    summary:
      'Streamlined storefront and checkout platform designed for fast product discovery, cart state, and order tracking.',
    overview:
      'Placeholder mission briefing — edit this description and repository links in src/data/projects.ts. QuickCart showcases responsive catalog filtering, persistent shopping cart logic, and a clean checkout flow.',
    techStack: ['JavaScript', 'PHP', 'MySQL', 'HTML5', 'CSS3'],
    features: [
      'Dynamic product catalog with category filtering and instant search',
      'Persistent shopping cart with quantity updates and live subtotal calculation',
      'Structured checkout workflow with order summary and confirmation state',
      'Modular inventory schema ready for admin product management',
    ],
    githubUrl: 'https://github.com/ymii1',
    liveDemoUrl: 'https://ymii1.github.io/Online-Portfolio/',
  },
];
