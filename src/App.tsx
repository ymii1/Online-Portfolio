import React, { useCallback, useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { PersonaBackdrop } from './components/PersonaBackdrop';
import { LevelProgress } from './components/LevelProgress';
import { CommandNav, NAV_ITEMS, NavItem } from './components/CommandNav';
import { StatusSection } from './components/StatusSection';
import { SkillsSection } from './components/SkillsSection';
import { MissionsSection } from './components/MissionsSection';
import { SocialLinksSection } from './components/SocialLinksSection';
import { Mp3PlayerHUD } from './components/Mp3PlayerHUD';
import { VelvetSwitcher } from './components/VelvetSwitcher';
import { PersonaCursor } from './components/PersonaCursor';
import { ThemeTransitionOverlay } from './components/ThemeTransitionOverlay';
import { PROFILE } from './data/profile';

const PortfolioShell: React.FC = () => {
  const [activeSection, setActiveSection] = useState<NavItem['id']>('status');

  const navigateTo = useCallback((id: NavItem['id']) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id as NavItem['id'];
          setActiveSection(id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Skip Link */}
      <a
        href="#status"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[140] focus:px-4 focus:py-2 focus:font-mono-hud focus:text-xs focus:font-bold"
        style={{
          background: 'var(--accent-primary)',
          color: 'var(--text-on-accent)',
          border: '2px solid var(--border-sharp)',
        }}
      >
        SKIP TO CONTENT
      </a>

      {/* Top Fixed Level-Up XP Scroll Progress Bar */}
      <LevelProgress activeSection={activeSection} />

      {/* Custom Era Reticle Cursor (Desktop fine pointers only; disabled on touch & reduced motion) */}
      <PersonaCursor />

      {/* Full-bleed Persona Era Artwork + Ambient Motes / CRT / Parallax */}
      <PersonaBackdrop />

      {/* Sticky Navigation + Persistent Top-Left HUD */}
      <CommandNav activeSection={activeSection} onNavigate={navigateTo} />

      {/* Core Sections */}
      <main>
        <StatusSection
          onGoToMissions={() => navigateTo('missions')}
          onGoToContact={() => navigateTo('social')}
        />
        <SkillsSection />
        <MissionsSection />
        <SocialLinksSection />
      </main>

      {/* Footer */}
      <footer
        className="relative z-10 py-6 pb-24 sm:pb-20"
        style={{
          borderTop: '2px solid var(--border-sharp)',
          background: 'var(--bg-surface)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 font-mono-hud text-xs sm:px-6">
          <span style={{ color: 'var(--text-muted)' }}>
            © 2026 {PROFILE.name.toUpperCase()} · {PROFILE.affiliation}
          </span>
          <a
            href="#status"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('status');
            }}
            className="font-bold underline-offset-4 hover:underline"
            style={{ color: 'var(--text-primary)' }}
          >
            RETURN TO TOP ↑
          </a>
        </div>
      </footer>

      {/* Protagonist Vintage MP3 Player Mini-HUD (Bottom-Left) */}
      <Mp3PlayerHUD />

      {/* Floating Velvet Era Switcher (Bottom-Right) & 3-Era Splash Overlay */}
      <VelvetSwitcher />
      <ThemeTransitionOverlay />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PortfolioShell />
    </ThemeProvider>
  );
};

export default App;
