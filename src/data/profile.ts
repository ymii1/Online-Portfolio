export interface SocialStat {
  id: string;
  label: string;
  value: number; // 0 to 100
  rankLabel: string;
  summary: string;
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
  bio: 'Second-year BSIT student specializing in Mobile & Web Applications. I architect database-backed web systems, desktop information platforms, and Android APIs—combining pragmatic backend engineering with clean team coordination.',
  portrait: {
    initials: 'AL',
    caption: 'PORTRAIT SLOT · REPLACE IN src/data/profile.ts',
    imageUrl: '', // Drop a path like './avatar.jpg' to swap the angled portrait placeholder
  },
  socialStats: [
    {
      id: 'backend',
      label: 'Backend',
      value: 88,
      rankLabel: 'Rank 5 · Dauntless',
      summary: 'PHP REST APIs, Python (Flask), Java data layers, and business logic integration.',
    },
    {
      id: 'frontend',
      label: 'Frontend',
      value: 82,
      rankLabel: 'Rank 4 · Expressive',
      summary: 'Responsive HTML5, CSS3, JavaScript, Bootstrap, React, and interactive UI craft.',
    },
    {
      id: 'databases',
      label: 'Databases',
      value: 86,
      rankLabel: 'Rank 5 · Scholarly',
      summary: 'Relational modeling in MySQL & SQLite plus Firebase real-time synchronization.',
    },
    {
      id: 'system-design',
      label: 'System Design',
      value: 80,
      rankLabel: 'Rank 4 · Strategist',
      summary: 'Requirements analysis, sprint orchestration, and multi-module app architecture.',
    },
    {
      id: 'ui-ux',
      label: 'UI / UX',
      value: 76,
      rankLabel: 'Rank 4 · Charismatic',
      summary: 'Figma wireframing, clear information hierarchy, and accessible user flows.',
    },
  ] satisfies SocialStat[],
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
      highlight: 'Focused on full-stack web engineering, Java desktop systems, and Android backends.',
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
      description: 'Inspect source repositories, commit logs, and full-stack experiments.',
      icon: 'github',
    },
    {
      id: 'linkedin',
      arcana: 'THE HIEROPHANT',
      rank: 'RANK 07',
      name: 'LinkedIn',
      handle: 'linkedin.com/in/alcaeus-lucero',
      href: 'https://linkedin.com/in/alcaeus-lucero',
      description: 'Connect for junior developer roles, internships, and technical collaborations.',
      icon: 'linkedin',
    },
    {
      id: 'email',
      arcana: 'THE STAR',
      rank: 'RANK MAX',
      name: 'Direct Mail',
      handle: 'alcaeusposa@gmail.com',
      href: 'mailto:alcaeusposa@gmail.com',
      description: 'Send a direct transmission for project inquiries or interview scheduling.',
      icon: 'mail',
    },
  ] satisfies SocialLinkItem[],
};
