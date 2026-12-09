import React, { useState } from 'react';
import { Crosshair } from 'lucide-react';
import { PROJECTS, ProjectMission } from '../data/projects';
import { ProjectCard } from './ProjectCard';
import { MissionBriefingModal } from './MissionBriefingModal';

export const MissionsSection: React.FC = () => {
  const [selectedMission, setSelectedMission] = useState<ProjectMission | null>(null);

  return (
    <section id="missions" className="relative z-10 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="persona-badge px-3 py-1 text-xs">
              <span>03 // ARCANA MISSION DECK</span>
            </span>
            <h2
              className="persona-heading mt-2 text-4xl sm:text-5xl"
              style={{ color: 'var(--text-primary)' }}
            >
              FEATURED MISSIONS
            </h2>
          </div>
          <p
            className="font-mono-hud flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--text-primary)' }}
          >
            <Crosshair className="h-4 w-4" style={{ color: 'var(--text-highlight)' }} />
            HOVER TO FLIP TAROT · CLICK FOR BRIEFING
          </p>
        </div>

        {/* Major Arcana 3D Tarot Flip Deck */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((mission, idx) => (
            <ProjectCard
              key={mission.id}
              mission={mission}
              index={idx}
              onSelect={setSelectedMission}
            />
          ))}
        </div>
      </div>

      <MissionBriefingModal
        mission={selectedMission}
        onClose={() => setSelectedMission(null)}
      />
    </section>
  );
};
