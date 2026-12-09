export interface SocialStat {
  id: string;
  label: string;
  value: number;
  rankLabel: string;
  summary: string;
}

export type SkillCategory = 'All' | 'Core' | 'Backend' | 'Frontend' | 'Tools';

export type SkillIconKey =
  | 'coffee'
  | 'braces'
  | 'server'
  | 'layout'
  | 'database'
  | 'atom'
  | 'wind'
  | 'git';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  level: number;
  costTag: string;
  description: string;
  icon: SkillIconKey;
  modular?: boolean;
}

export interface SocialLinkItem {
  id: string;
  arcana: string;
  rank: string;
  name: string;
  handle: string;
  href: string;
  description: string;
  icon: 'github' | 'linkedin' | 'mail';
}

export interface TimelineEntry {
  period: string;
  title: string;
  org: string;
  highlight: string;
}

export const SKILL_CATEGORIES: SkillCategory[] = ['All', 'Core', 'Backend', 'Frontend', 'Tools'];

export const PROFILE = {
  name: 'Alcaeus Lucero',
  codename: 'YMII1',
  title: 'Full-Stack & Backend Developer',
  location: 'Cavite, Philippines',
  affiliation: 'National University – Dasmariñas · BSIT (Mobile & Web Applications)',
  availability: 'OPEN TO JUNIOR DEV ROLES & TECH INTERNSHIPS',
  resumeUrl: './Alcaeus_Lucero_ATS_Resume.pdf',
  contactEndpoint: 'https://formsubmit.co/ajax/alcaeusposa@gmail.com',
  email: 'alcaeusposa@gmail.com',
  bio: 'Second-year BSIT student specializing in Mobile & Web Applications. I architect database-backed web systems, desktop information platforms, and responsive storefronts—combining pragmatic backend engineering with structured team delivery.',
  portrait: {
    initials: 'AL',
    badge: 'LV. 02 BSIT',
    imageUrl: '', // Set e.g. './avatar.jpg' to replace the angled portrait placeholder
  },
  socialStats: [
    {
      id: 'backend',
      label: 'Backend',
      value: 88,
      rankLabel: 'Rank 5 · Dauntless',
      summary: 'PHP APIs, Java backend architecture, role-based access control, and order workflows.',
    },
    {
      id: 'frontend',
      label: 'Frontend',
      value: 84,
      rankLabel: 'Rank 4 · Expressive',
      summary: 'Responsive HTML/CSS, JavaScript, React, Tailwind CSS, and kinetic interactive interfaces.',
    },
    {
      id: 'databases',
      label: 'Databases',
      value: 86,
      rankLabel: 'Rank 5 · Scholarly',
      summary: 'Normalized MySQL relational schemas, query design, and reliable state persistence.',
    },
    {
      id: 'system-design',
      label: 'System Design',
      value: 82,
      rankLabel: 'Rank 4 · Strategist',
      summary: 'End-to-end requirements analysis, validation pipelines, and sprint coordination.',
    },
    {
      id: 'ui-ux',
      label: 'UI / UX',
      value: 78,
      rankLabel: 'Rank 4 · Charismatic',
      summary: 'High-contrast accessible layouts, Figma wireframing, and ergonomic mobile flows.',
    },
  ] satisfies SocialStat[],
  skills: [
    {
      id: 'java',
      name: 'Java',
      category: 'Backend',
      level: 86,
      costTag: 'SP 12',
      description: 'Object-oriented backend logic, desktop Student Information Systems, and data layers.',
      icon: 'coffee',
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'Core',
      level: 85,
      costTag: 'SP 10',
      description: 'Interactive client state, reactive cart logic, async APIs, and TypeScript workflows.',
      icon: 'braces',
    },
    {
      id: 'php',
      name: 'PHP',
      category: 'Backend',
      level: 84,
      costTag: 'SP 14',
      description: 'Server-side web workflows, custom storefront backends, and MySQL API endpoints.',
      icon: 'server',
    },
    {
      id: 'html-css',
      name: 'HTML/CSS',
      category: 'Frontend',
      level: 92,
      costTag: 'SP 08',
      description: 'Semantic markup, responsive layouts, custom CSS token engines, and WCAG AA contrast.',
      icon: 'layout',
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'Backend',
      level: 86,
      costTag: 'SP 16',
      description: 'Normalized relational schemas, enrollment records, order persistence, and inventory sync.',
      icon: 'database',
      modular: true,
    },
    {
      id: 'react',
      name: 'React',
      category: 'Frontend',
      level: 80,
      costTag: 'SP 12',
      description: 'Component architecture, custom hooks, accessible modals, and interactive UI state.',
      icon: 'atom',
      modular: true,
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      category: 'Frontend',
      level: 84,
      costTag: 'SP 08',
      description: 'Utility-first styling paired with CSS custom properties for multi-theme design systems.',
      icon: 'wind',
      modular: true,
    },
    {
      id: 'git',
      name: 'Git',
      category: 'Tools',
      level: 85,
      costTag: 'PASSIVE',
      description: 'Version control, branch workflows, GitHub Actions deployments, and team collaboration.',
      icon: 'git',
      modular: true,
    },
  ] satisfies SkillItem[],
  timeline: [
    {
      period: 'FEB 2024 – MAR 2024',
      title: 'IT Intern',
      org: 'Municipality of Silang — Office of the Municipal Accountant',
      highlight: 'Contributed to a 20% improvement in financial document turnaround efficiency.',
    },
    {
      period: '2024 – EXPECTED 2028',
      title: 'BSIT — Mobile & Web Applications',
      org: 'National University – Dasmariñas (2nd Year)',
      highlight: 'Focused on full-stack web engineering, Java systems, and database architecture.',
    },
    {
      period: '2022 – 2024',
      title: 'Senior High School — TVL-ICT Strand',
      org: 'Philippine Christian University – Dasmariñas',
      highlight: 'Graduated with Honors.',
    },
  ] satisfies TimelineEntry[],
  socialLinks: [
    {
      id: 'github',
      arcana: 'THE HERMIT',
      rank: 'RANK 08',
      name: 'GitHub',
      handle: 'github.com/ymii1',
      href: 'https://github.com/ymii1',
      description: 'Inspect source repositories, full-stack projects, and commit history.',
      icon: 'github',
    },
    {
      id: 'linkedin',
      arcana: 'THE HIEROPHANT',
      rank: 'RANK 07',
      name: 'LinkedIn',
      handle: 'linkedin.com/in/alcaeus-lucero',
      href: 'https://linkedin.com/in/alcaeus-lucero',
      description: 'Connect for junior developer roles, internships, and technical teams.',
      icon: 'linkedin',
    },
    {
      id: 'email',
      arcana: 'THE STAR',
      rank: 'RANK MAX',
      name: 'Email',
      handle: 'alcaeusposa@gmail.com',
      href: 'mailto:alcaeusposa@gmail.com',
      description: 'Send a direct message for project inquiries or interview scheduling.',
      icon: 'mail',
    },
  ] satisfies SocialLinkItem[],
  dialogue: {
    speaker: 'ALCAEUS // SYSTEM',
    prompts: {
      idle: 'Ready to forge a new Social Link? Focus any field below to transmit your mission briefing.',
      name: 'Identify yourself—what name or codename should I log on this confidant dossier?',
      email: 'Drop a valid return frequency (email) so I can send back an immediate response.',
      message: 'Brief me on the role, internship, or software project. Every detail counts.',
      error: 'MISSING INTEL — Check the highlighted fields before initiating transmission.',
      sent: 'SOCIAL LINK RANK UP! Your transmission has been logged—I will get back to you shortly.',
    },
  },
};
