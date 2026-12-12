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

export interface JourneyStage {
  rank: number;
  personaRank: string;
  title: string;
  timeline: string;
  summary: string;
  deliverable: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issued: string;
  credentialId: string;
  skills: string[];
  credentialUrl?: string;
}

export const SKILL_CATEGORIES: SkillCategory[] = ['All', 'Core', 'Backend', 'Frontend', 'Tools'];

export const PROFILE = {
  name: 'Alcaeus Lucero',
  codename: 'YMII1',
  title: 'Freelance Full-Stack & Web Systems Developer',
  location: 'Cavite, Philippines · Remote Worldwide',
  affiliation: 'Custom Web Apps · Storefronts · Admin Dashboards · Backend APIs',
  availability: 'ACCEPTING FREELANCE PROJECTS & CLIENT COMMISSIONS',
  resumeUrl: './Alcaeus_Lucero_ATS_Resume.pdf',
  web3formsAccessKey: '', // Paste free key from https://web3forms.com/ for instant ~400ms email delivery
  contactEndpoint: 'https://formsubmit.co/ajax/alcaeusposa@gmail.com',
  email: 'alcaeusposa@gmail.com',
  bio: 'I build fast, database-backed web apps, custom ordering platforms, and admin dashboards for small businesses and founders. From storefront UX to PHP, Java, and MySQL backends, I ship clean, reliable systems that save time and turn visitors into customers.',
  portrait: {
    initials: 'AL',
    badge: 'FREELANCE DEV',
    imageUrl: '', // Set e.g. './avatar.jpg' to replace the angled portrait placeholder
  },
  socialStats: [
    {
      id: 'backend',
      label: 'Backend',
      value: 88,
      rankLabel: 'Rank 5 · Dauntless',
      summary: 'PHP APIs, Java backend architecture, role-based portals, and custom order workflows.',
    },
    {
      id: 'frontend',
      label: 'Frontend',
      value: 84,
      rankLabel: 'Rank 4 · Expressive',
      summary: 'Responsive storefronts, React & Tailwind CSS interfaces, and conversion-focused layouts.',
    },
    {
      id: 'databases',
      label: 'Databases',
      value: 86,
      rankLabel: 'Rank 5 · Scholarly',
      summary: 'Normalized MySQL schemas, inventory sync, and reliable order & user state persistence.',
    },
    {
      id: 'system-design',
      label: 'System Design',
      value: 82,
      rankLabel: 'Rank 4 · Strategist',
      summary: 'Scoping client requirements, workflow automation, and end-to-end delivery planning.',
    },
    {
      id: 'ui-ux',
      label: 'UI / UX',
      value: 78,
      rankLabel: 'Rank 4 · Charismatic',
      summary: 'High-contrast accessible layouts, Figma prototyping, and mobile-first ergonomics.',
    },
  ] satisfies SocialStat[],
  skills: [
    {
      id: 'java',
      name: 'Java',
      category: 'Backend',
      level: 86,
      costTag: 'SP 12',
      description: 'Object-oriented backend logic, desktop information systems, and structured data layers.',
      icon: 'coffee',
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'Core',
      level: 85,
      costTag: 'SP 10',
      description: 'Interactive client state, reactive cart engines, async APIs, and TypeScript builds.',
      icon: 'braces',
    },
    {
      id: 'php',
      name: 'PHP',
      category: 'Backend',
      level: 84,
      costTag: 'SP 14',
      description: 'Custom business storefronts, order-tracking backends, and MySQL API endpoints.',
      icon: 'server',
    },
    {
      id: 'html-css',
      name: 'HTML/CSS',
      category: 'Frontend',
      level: 92,
      costTag: 'SP 08',
      description: 'Semantic markup, responsive landing pages, custom design systems, and WCAG AA contrast.',
      icon: 'layout',
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'Backend',
      level: 86,
      costTag: 'SP 16',
      description: 'Normalized relational schemas, order persistence, customer records, and inventory sync.',
      icon: 'database',
      modular: true,
    },
    {
      id: 'react',
      name: 'React',
      category: 'Frontend',
      level: 80,
      costTag: 'SP 12',
      description: 'Component-driven web apps, interactive dashboards, and snappy client experiences.',
      icon: 'atom',
      modular: true,
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      category: 'Frontend',
      level: 84,
      costTag: 'SP 08',
      description: 'Rapid, maintainable styling paired with CSS custom properties for bespoke brand looks.',
      icon: 'wind',
      modular: true,
    },
    {
      id: 'git',
      name: 'Git',
      category: 'Tools',
      level: 85,
      costTag: 'PASSIVE',
      description: 'Clean version control, automated deployments, and transparent client handoffs.',
      icon: 'git',
      modular: true,
    },
  ] satisfies SkillItem[],
  timeline: [
    {
      period: 'SERVICE 01 // WEB APPS',
      title: 'Storefronts & Portals',
      org: 'PHP · JavaScript · React · MySQL',
      highlight: 'Custom ordering systems, landing pages, and client dashboards built for real workflows.',
    },
    {
      period: 'SERVICE 02 // BACKEND',
      title: 'APIs & Databases',
      org: 'Java · PHP · MySQL · Validation',
      highlight: 'Clean relational data layers, role-based access control, and reliable order/record sync.',
    },
    {
      period: 'TRACK RECORD // PMI CERTIFIED',
      title: 'PMI Ready® · 20% Faster',
      org: 'Project Management Institute · Silang Internship',
      highlight:
        'PMI Project Management Ready® certified with proven workflow gains and 5 shipped systems.',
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
      description: 'Review shipped codebases, full-stack systems, and UI engineering work.',
      icon: 'github',
    },
    {
      id: 'linkedin',
      arcana: 'THE HIEROPHANT',
      rank: 'RANK 07',
      name: 'LinkedIn',
      handle: 'linkedin.com/in/alcaeus-lucero',
      href: 'https://linkedin.com/in/alcaeus-lucero',
      description: 'Connect for freelance contracts, ongoing retainers, and web builds.',
      icon: 'linkedin',
    },
    {
      id: 'email',
      arcana: 'THE STAR',
      rank: 'RANK MAX',
      name: 'Email',
      handle: 'alcaeusposa@gmail.com',
      href: 'mailto:alcaeusposa@gmail.com',
      description: 'Send your project scope, timeline, or question directly for a fast reply.',
      icon: 'mail',
    },
  ] satisfies SocialLinkItem[],
  dialogue: {
    speaker: 'ALCAEUS // SYSTEM',
    prompts: {
      idle: 'Need a custom web app, storefront, or backend built? Focus any field below to send your project brief.',
      name: 'Who am I speaking with? Drop your name or business name so I can address you properly.',
      email: 'Leave your best email address so I can reply with next steps, timeline, and a quote.',
      message: 'Tell me what you need built, fixed, or automated—plus your rough timeline or goals.',
      error: 'MISSING INTEL — Check the highlighted fields before sending your project brief.',
      sent: 'SOCIAL LINK RANK UP! Your project brief is logged—I will reply with next steps shortly.',
    },
  },
  clientJourney: [
    {
      rank: 1,
      personaRank: 'RANK 01 · CONTRACT',
      title: 'Discovery & Scope',
      timeline: 'Day 1–2',
      summary:
        'We align on your business goals, user flows, must-have features, and target timeline with zero jargon.',
      deliverable: 'Clear feature checklist, milestone plan & transparent quote',
    },
    {
      rank: 2,
      personaRank: 'RANK 02 · BLUEPRINT',
      title: 'Architecture & UI',
      timeline: 'Day 3–5',
      summary:
        'I map out your database schema, API routes, and responsive layout so every screen feels intentional before code scales.',
      deliverable: 'Database ERD, wireframes & interactive visual direction',
    },
    {
      rank: 3,
      personaRank: 'RANK 03 · EXECUTION',
      title: 'Build & Live Preview',
      timeline: 'Week 1–3',
      summary:
        'Iterative full-stack development with staging links so you can test features in your browser and request tweaks early.',
      deliverable: 'Live preview link, responsive frontend & tested API/DB',
    },
    {
      rank: 4,
      personaRank: 'RANK MAX · SHIPPED',
      title: 'Launch & Handoff',
      timeline: 'Launch Day',
      summary:
        'Production deployment, performance checks, clean GitHub repository handoff, and quick walkthrough docs.',
      deliverable: 'Deployed app, full source code & post-launch support',
    },
  ] satisfies JourneyStage[],
  certifications: [
    {
      id: 'pmi-pm-ready',
      title: 'PMI Project Management Ready®',
      issuer: 'Project Management Institute',
      issued: 'Issued Sep 2026 · Expires Sep 2031',
      credentialId: 'c5ca2c9f-88dd-4be0-8d10-0d0c399d13ea',
      credentialUrl:
        'https://www.credly.com/badges/c5ca2c9f-88dd-4be0-8d10-0d0c399d13ea/linked_in_profile',
      skills: ['Project Scoping', 'Milestone Planning', 'Leadership Development', 'Team Leadership'],
    },
  ] satisfies CertificationItem[],
};
