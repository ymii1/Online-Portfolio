import React, { useEffect, useRef, useState } from 'react';
import { PersonaTheme, usePersonaTheme } from '../context/ThemeContext';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], .persona-card';

export const PersonaCursor: React.FC = () => {
  const { theme, isPersonaMode, reducedMotion } = usePersonaTheme();
  const [domTheme, setDomTheme] = useState<PersonaTheme>(
    theme === 'p3' || theme === 'p4' || theme === 'p5' ? theme : 'p5',
  );
  const [enabled, setEnabled] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const [isClicking, setIsClicking] = useState<boolean>(false);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetPosRef = useRef<{ x: number; y: number }>({ x: -120, y: -120 });
  const rafRef = useRef<number | null>(null);

  // Sync with ThemeContext AND MutationObserver on documentElement[data-theme]
  useEffect(() => {
    if (theme === 'p3' || theme === 'p4' || theme === 'p5') setDomTheme(theme);
  }, [theme]);

  useEffect(() => {
    const syncAttr = () => {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'p3' || attr === 'p4' || attr === 'p5') {
        setDomTheme(attr);
      }
    };
    syncAttr();
    const observer = new MutationObserver(syncAttr);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  // Enable strictly in Persona Mode on desktop fine-pointer devices when reduced motion is NOT active
  useEffect(() => {
    if (!isPersonaMode || reducedMotion) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [isPersonaMode, reducedMotion]);

  // Zero-lag translate3d tracking + global hover/click state detection
  // Uses Pointer Events (capture phase) so dragging Tutong, Shadow, or any draggable element never freezes the cursor!
  useEffect(() => {
    if (!enabled) return;

    let isVisibleLocal = false;
    let isHoverLocal = false;
    let isClickingLocal = false;

    const flushPosition = () => {
      rafRef.current = null;
      if (cursorRef.current) {
        const { x, y } = targetPosRef.current;
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    const syncHoverFromTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const nextHover = Boolean(el?.closest(INTERACTIVE_SELECTOR));
      if (nextHover !== isHoverLocal) {
        isHoverLocal = nextHover;
        setIsHovering(nextHover);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPosRef.current.x = e.clientX;
      targetPosRef.current.y = e.clientY;

      if (!isVisibleLocal) {
        isVisibleLocal = true;
        setVisible(true);
      }

      if (!isClickingLocal) {
        syncHoverFromTarget(e.target);
      }

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flushPosition);
      }
    };

    const onMouseEnter = () => {
      if (!isVisibleLocal) {
        isVisibleLocal = true;
        setVisible(true);
      }
    };

    const onMouseLeave = () => {
      isVisibleLocal = false;
      isHoverLocal = false;
      isClickingLocal = false;
      setVisible(false);
      setIsHovering(false);
      setIsClicking(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      isClickingLocal = true;
      setIsClicking(true);
      targetPosRef.current.x = e.clientX;
      targetPosRef.current.y = e.clientY;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flushPosition);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      isClickingLocal = false;
      setIsClicking(false);
      syncHoverFromTarget(e.target);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true, capture: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true, capture: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true, capture: true });
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('pointercancel', onPointerUp, true);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const activeTheme = domTheme;

  // Era-specific transform math (hover morph + click snap/recoil)
  const innerTransform = (() => {
    if (activeTheme === 'p3') {
      if (isClicking) return 'translate(-50%, -50%) scale(0.85) rotate(45deg)';
      if (isHovering) return 'translate(-50%, -50%) scale(1.6) rotate(45deg)';
      return 'translate(-50%, -50%) scale(1) rotate(0deg)';
    }
    if (activeTheme === 'p4') {
      if (isClicking) return 'translate(-50%, -50%) scale(0.84)';
      if (isHovering) return 'translate(-50%, -50%) scale(1.38)';
      return 'translate(-12%, -12%) scale(1)';
    }
    // p5
    if (isClicking) return 'translate(-50%, -50%) scale(0.82) rotate(-26deg)';
    if (isHovering) return 'translate(-50%, -50%) scale(1.36)';
    return 'translate(-14%, -14%) scale(1)';
  })();

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-testid="persona-cursor"
      data-cursor-theme={activeTheme}
      data-hovering={isHovering ? 'true' : 'false'}
      data-clicking={isClicking ? 'true' : 'false'}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9999,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        willChange: 'transform',
        transform: 'translate3d(-120px, -120px, 0)',
      }}
    >
      <div
        style={{
          transform: innerTransform,
          transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* ─── P3 DARK HOUR: CYAN DOT + CROSSHAIR -> 1.6x 45deg LOCK-ON BRACKETS ─── */}
        {activeTheme === 'p3' && (
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            style={{
              filter: isHovering
                ? 'drop-shadow(0 0 6px var(--accent-primary))'
                : 'drop-shadow(0 0 2px var(--accent-primary))',
            }}
          >
            {/* Center electric cyan dot */}
            <circle cx="18" cy="18" r="2.4" fill="var(--accent-primary)" />

            {/* Thin geometric crosshair reticle */}
            <circle
              cx="18"
              cy="18"
              r="9"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="1.2"
              opacity="0.85"
            />
            <line x1="18" y1="4" x2="18" y2="11" stroke="var(--accent-primary)" strokeWidth="1.2" />
            <line x1="18" y1="25" x2="18" y2="32" stroke="var(--accent-primary)" strokeWidth="1.2" />
            <line x1="4" y1="18" x2="11" y2="18" stroke="var(--accent-primary)" strokeWidth="1.2" />
            <line x1="25" y1="18" x2="32" y2="18" stroke="var(--accent-primary)" strokeWidth="1.2" />

            {/* 4 Glowing Lock-On Corner Brackets on Hover */}
            {isHovering && (
              <g stroke="var(--accent-primary)" strokeWidth="1.8" fill="none">
                <polyline points="4,10 4,4 10,4" />
                <polyline points="26,4 32,4 32,10" />
                <polyline points="32,26 32,32 26,32" />
                <polyline points="10,32 4,32 4,26" />
              </g>
            )}
          </svg>
        )}

        {/* ─── P4 MIDNIGHT CHANNEL: ANGLED POINTER -> HOLLOW DIAMOND TARGET + ORANGE CORNERS ─── */}
        {activeTheme === 'p4' && (
          <>
            {isHovering ? (
              <svg width="36" height="36" viewBox="0 0 36 36" className="cursor-reticle-spin">
                <polygon
                  points="18,3 33,18 18,33 3,18"
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="3.2"
                />
                <polygon
                  points="18,9 27,18 18,27 9,18"
                  fill="none"
                  stroke="var(--bg-base)"
                  strokeWidth="2"
                />
                {/* Vibrant orange corner accents */}
                <rect x="15.5" y="0.5" width="5" height="5" fill="var(--accent-secondary)" />
                <rect x="30.5" y="15.5" width="5" height="5" fill="var(--accent-secondary)" />
                <rect x="15.5" y="30.5" width="5" height="5" fill="var(--accent-secondary)" />
                <rect x="0.5" y="15.5" width="5" height="5" fill="var(--accent-secondary)" />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 28 28">
                {/* Hard offset black shadow */}
                <polygon points="6,5 25,13 16,17 12,26" fill="var(--accent-primary)" />
                {/* Bold black-bordered yellow geometric angled pointer */}
                <polygon
                  points="3,2 22,10 13,14 9,23"
                  fill="var(--bg-base)"
                  stroke="var(--accent-primary)"
                  strokeWidth="2.6"
                  strokeLinejoin="miter"
                />
              </svg>
            )}
          </>
        )}

        {/* ─── P5 METAVERSE: JAGGED POINTER -> TILTED 5-POINT STAR RETICLE ─── */}
        {activeTheme === 'p5' && (
          <>
            {isHovering ? (
              <svg width="34" height="34" viewBox="0 0 34 34" className="cursor-p5-star">
                <polygon
                  points="17,2 21,12.5 32,13 23.5,20 26.5,31 17,24.5 7.5,31 10.5,20 2,13 13,12.5"
                  fill="var(--accent-primary)"
                  stroke="var(--accent-secondary)"
                  strokeWidth="2"
                  strokeLinejoin="miter"
                />
                <circle cx="17" cy="17" r="2.2" fill="var(--accent-secondary)" />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 28 28">
                {/* Offset white jagged rim */}
                <polygon points="5,4 25,12 15,16 11,25" fill="var(--accent-secondary)" />
                {/* Tilted crimson jagged pointer */}
                <polygon
                  points="3,2 23,10 13,14 9,23"
                  fill="var(--accent-primary)"
                  stroke="var(--accent-secondary)"
                  strokeWidth="1.8"
                  strokeLinejoin="miter"
                />
              </svg>
            )}
          </>
        )}
      </div>
    </div>
  );
};
