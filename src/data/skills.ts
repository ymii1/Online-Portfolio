export type SkillCategory = 'All' | 'Core' | 'Backend' | 'Frontend' | 'Database' | 'Frameworks';

export type SkillIconKey =
  | 'coffee'
  | 'braces'
  | 'server'
  | 'layout'
  | 'terminal'
  | 'database'
  | 'flame'
  | 'layers'
  | 'smartphone'
  | 'git';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  level: number; // 0 to 100
  costTag: string;
  description: string;
  icon: SkillIconKey;
  isPlaceholderSlot?: boolean;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'All',
  'Core',
  'Backend',
  'Frontend',
  'Database',
  'Frameworks',
];

export const SKILLS: SkillItem[] = [
  {
    id: 'java',
    name: 'Java',
    category: 'Core',
    level: 85,
    costTag: 'SP 12',
    description: 'Object-oriented backend logic, JavaFX desktop architecture, and Android modules.',
    icon: 'coffee',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Core',
    level: 84,
    costTag: 'SP 10',
    description: 'Interactive web interfaces, async REST consumption, and modern TypeScript workflows.',
    icon: 'braces',
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'Backend',
    level: 82,
    costTag: 'SP 14',
    description: 'Server-side web applications, REST API endpoints, and MySQL bridge layers.',
    icon: 'server',
  },
  {
    id: 'html-css',
    name: 'HTML5 / CSS3',
    category: 'Frontend',
    level: 92,
    costTag: 'SP 08',
    description: 'Semantic layouts, responsive CSS grids, custom theme systems, and accessible UI.',
    icon: 'layout',
  },
  {
    id: 'python-flask',
    name: 'Python (Flask)',
    category: 'Backend',
    level: 78,
    costTag: 'SP 14',
    description: 'Lightweight web routing, server templates, and clean SQLite persistence.',
    icon: 'terminal',
  },
  {
    id: 'mysql-sqlite',
    name: 'MySQL & SQLite',
    category: 'Database',
    level: 86,
    costTag: 'SP 16',
    description: 'Normalized relational schemas, transaction handling, and query optimization.',
    icon: 'database',
  },
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'Database',
    level: 76,
    costTag: 'SP 12',
    description: 'Real-time cloud synchronization and mobile data persistence for Android apps.',
    icon: 'flame',
  },
  {
    id: 'react-bootstrap',
    name: 'React / Bootstrap / Tailwind',
    category: 'Frameworks',
    level: 80,
    costTag: 'SP 10',
    description: 'Component-driven UI engineering—editable modular slot for frontend frameworks.',
    icon: 'layers',
    isPlaceholderSlot: true,
  },
  {
    id: 'android-kotlin',
    name: 'Android Studio (Java/Kotlin)',
    category: 'Frameworks',
    level: 75,
    costTag: 'SP 18',
    description: 'Mobile client integration with remote PHP endpoints and local/cloud state sync.',
    icon: 'smartphone',
  },
  {
    id: 'git-github',
    name: 'Git, GitHub & Figma',
    category: 'Core',
    level: 84,
    costTag: 'PASSIVE',
    description: 'Branch workflows, sprint coordination, systems analysis, and UI prototyping.',
    icon: 'git',
  },
];
