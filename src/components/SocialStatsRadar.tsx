import React, { useState } from 'react';
import { SocialStat } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';

interface SocialStatsRadarProps {
  stats: SocialStat[];
}

const CX = 175;
const CY = 165;
const MAX_R = 102;
const RINGS = [0.25, 0.5, 0.75, 1];

function polarToCartesian(index: number, total: number, radius: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return {
    x: CX + Math.cos(angle) * radius,
    y: CY + Math.sin(angle) * radius,
  };
}

export const SocialStatsRadar: React.FC<SocialStatsRadarProps> = ({ stats }) => {
  const { reducedMotion, audio } = usePersonaTheme();
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const total = stats.length;
  const activeStat = stats[activeIndex];

  const dataPoints = stats.map((stat, i) =>
    polarToCartesian(i, total, (stat.value / 100) * MAX_R),
  );
  const polygonPath = dataPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');

  return (
    <div className="persona-panel p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <span className="persona-badge px-2.5 py-0.5 text-[11px]">
            <span>SOCIAL STATS</span>
          </span>
          <h3
            className="persona-heading mt-1.5 text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            CORE PARAMETERS
          </h3>
        </div>
        <span
          className="font-mono-hud text-xs font-bold"
          style={{ color: 'var(--text-muted)' }}
        >
          5-AXIS MATRIX
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-[350px]">
        <svg
          viewBox="0 0 350 330"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="5-Axis Developer Social Stats Radar Chart"
        >
          {/* Background concentric pentagons */}
          {RINGS.map((factor) => {
            const ringPts = stats
              .map((_, i) => {
                const pt = polarToCartesian(i, total, MAX_R * factor);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={factor}
                points={ringPts}
                fill="none"
                stroke="var(--radar-grid)"
                strokeWidth={factor === 1 ? 1.5 : 1}
              />
            );
          })}

          {/* Axis spokes */}
          {stats.map((stat, i) => {
            const outer = polarToCartesian(i, total, MAX_R);
            return (
              <line
                key={stat.id}
                x1={CX}
                y1={CY}
                x2={outer.x}
                y2={outer.y}
                stroke="var(--radar-grid)"
                strokeWidth="1"
              />
            );
          })}

          {/* Stat Polygon driven purely by CSS custom properties */}
          <polygon
            points={polygonPath}
            strokeWidth="3"
            strokeLinejoin="miter"
            style={{
              fill: 'var(--radar-fill)',
              stroke: 'var(--radar-stroke)',
              transition: reducedMotion ? 'none' : 'fill 300ms ease, stroke 300ms ease',
            }}
          />

          {/* Interactive Vertex Nodes & Axis Labels */}
          {stats.map((stat, i) => {
            const pt = dataPoints[i];
            const labelPos = polarToCartesian(i, total, MAX_R + 28);
            const isSelected = activeIndex === i;

            return (
              <g
                key={stat.id}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`${stat.label}: ${stat.value} out of 100, ${stat.rankLabel}`}
                onMouseEnter={() => {
                  setActiveIndex(i);
                  audio.playTick();
                }}
                onFocus={() => setActiveIndex(i)}
                onClick={() => {
                  setActiveIndex(i);
                  audio.playConfirm();
                }}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 7.5 : 5}
                  style={{
                    fill: isSelected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    stroke: 'var(--text-primary)',
                    strokeWidth: 2.5,
                  }}
                />
                <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-mono-hud text-[11px] font-bold uppercase"
                  style={{
                    fill: isSelected ? 'var(--text-highlight)' : 'var(--text-muted)',
                  }}
                >
                  {stat.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Parameter Tooltip */}
      <div
        className="mt-2 p-3.5"
        style={{
          background: 'var(--bg-elevated)',
          borderLeft: '4px solid var(--border-sharp)',
          borderTop: '1px solid var(--border-subtle)',
          borderRight: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-display text-lg tracking-wide uppercase"
            style={{ color: 'var(--text-primary)' }}
          >
            {activeStat.label} — {activeStat.rankLabel}
          </span>
          <span className="persona-badge px-2 py-0.5 text-xs">
            <span>{activeStat.value}/100</span>
          </span>
        </div>
        <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {activeStat.summary}
        </p>
      </div>
    </div>
  );
};
