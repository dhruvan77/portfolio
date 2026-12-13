import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { transitionDirector } from './animation/TransitionDirector';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';
import {
  AboutOverlay,
  ArchiveOverlay,
  ContactOverlay,
  HubOverlay,
  LabOverlay,
  ProjectsOverlay,
  SkillsOverlay,
} from './components/ChamberOverlays';
import { DetailPanel } from './components/DetailPanel';
import { HUD } from './components/HUD';
import { IntroOverlay } from './components/IntroOverlay';
import { CHAMBERS } from './data/profile';
import { getProjectBySlug } from './data/projects';
import { ChamberId, GateChamberId, ProjectSlug, ViewMode } from './data/types';
import { useAudio } from './hooks/useAudio';
import { useCapabilities } from './hooks/useCapabilities';
import { useHashRoute } from './hooks/useHashRoute';
import { useReducedMotion } from './hooks/useReducedMotion';
import { IndexPortfolio } from './index-mode/IndexPortfolio';
import {
  CHAMBER_SEQUENCE,
  cycleGateIndex,
  getGateIndexById,
  stepChamber,
} from './utils/routing';

// Lazy-load the Three.js / R3F universe so initial HTML/CSS/JS stays lean
const UniverseCanvas = lazy(() => import('./scenes/UniverseCanvas'));

function getInitialQueryOverrides() {
  if (typeof window === 'undefined') {
    return { autostart: false, forcedMode: null as ViewMode | null };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const modeParam = params.get('mode');
  const forcedMode: ViewMode | null =
    modeParam === '3d' || modeParam === 'index' ? modeParam : null;
  return { autostart, forcedMode };
}

const CHAPTER_LABELS: Record<ChamberId, { index: string; label: string }> = {
  hub: { index: '00', label: 'Universe' },
  about: { index: '01', label: 'About' },
  projects: { index: '02', label: 'Projects' },
  skills: { index: '03', label: 'Skills' },
  lab: { index: '04', label: 'The Lab' },
  archive: { index: '05', label: 'Archive' },
  contact: { index: '06', label: 'Contact' },
};

export default function App() {
  const reducedMotion = useReducedMotion();
  const capabilities = useCapabilities(reducedMotion);
  const { route, pushRoute } = useHashRoute();
  const audio = useAudio();

  const initialQuery = getInitialQueryOverrides();

  const [mode, setMode] = useState<ViewMode>(() => {
    if (initialQuery.forcedMode === '3d' && capabilities.webglSupported) return '3d';
    if (initialQuery.forcedMode === 'index') return 'index';
    return capabilities.shouldDefaultToIndex ? 'index' : '3d';
  });

  // Land directly in the full-bleed 3D experience without a blocking splash overlay
  const [introActive, setIntroActive] = useState<boolean>(false);

  const [focusedGateIndex, setFocusedGateIndex] = useState<number>(1);
  const [hoveredGate, setHoveredGate] = useState<GateChamberId | null>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectSlug | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedSkillProject, setSelectedSkillProject] = useState<ProjectSlug | null>(null);
  const [labTab, setLabTab] = useState<'systems' | 'diagrams'>('systems');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [announcement, setAnnouncement] = useState('The Infinite Universe — Dhruvan S S');

  const scrollLockUntilRef = useRef<number>(0);
  const scrollAccumRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  // Close any open on-demand detail sheet when switching chambers
  useEffect(() => {
    setDrawerOpen(false);
  }, [route.chamber]);

  // Auto-dismiss intro if a hashchange navigates directly to a chamber or project deep link
  useEffect(() => {
    if (introActive && (route.chamber !== 'hub' || route.projectSlug !== null)) {
      setIntroActive(false);
    }
  }, [introActive, route.chamber, route.projectSlug]);

  // Keep body data attributes updated for accessible inspection and debugging
  useEffect(() => {
    document.body.dataset.mode = mode;
    document.body.dataset.chamber = introActive && mode === '3d' ? 'intro' : route.chamber;
    document.body.dataset.project = route.projectSlug || '';
  }, [mode, introActive, route.chamber, route.projectSlug]);

  // Subscribe to TransitionDirector active state
  useEffect(() => {
    return transitionDirector.subscribe((state) => {
      setIsTransitioning(state.active);
    });
  }, []);

  const navigateToChamber = useCallback(
    (target: ChamberId, projectSlug: ProjectSlug | null = null) => {
      if (mode === 'index') {
        pushRoute(target, projectSlug);
        setAnnouncement(
          projectSlug
            ? `Viewing project ${getProjectBySlug(projectSlug)?.name ?? projectSlug}`
            : `Navigated to ${target}`,
        );
        return;
      }

      if (introActive) {
        setIntroActive(false);
      }

      if (target === route.chamber) {
        pushRoute(target, projectSlug);
        if (projectSlug) {
          audio.playTone('select');
          setAnnouncement(`Inspecting ${getProjectBySlug(projectSlug)?.name ?? projectSlug}`);
        }
        return;
      }

      audio.playTone(target === 'hub' ? 'back' : 'transition');
      transitionDirector.start({
        from: route.chamber,
        to: target,
        reducedMotion,
        onSwap: () => {
          pushRoute(target, projectSlug);
          const meta = CHAMBERS.find((c) => c.id === target);
          setAnnouncement(
            target === 'hub'
              ? 'Returned to Main Hub'
              : `Entered ${meta?.label ?? target} chamber`,
          );
        },
      });
    },
    [mode, introActive, route.chamber, pushRoute, audio, reducedMotion],
  );

  // Smooth Scroll-Driven Chapter Navigation (Wheel + Touch Swipe)
  useEffect(() => {
    if (mode !== '3d' || introActive) return;

    const isInsideScrollableSurface = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest('[data-scroll-surface="true"], [role="dialog"]'));
    };

    const triggerStep = (dir: 1 | -1) => {
      const now = performance.now();
      if (now < scrollLockUntilRef.current || isTransitioning) return;
      const next = stepChamber(route.chamber, dir);
      if (next !== route.chamber) {
        scrollLockUntilRef.current = now + 950;
        scrollAccumRef.current = 0;
        navigateToChamber(next);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (drawerOpen || route.projectSlug !== null) return;
      if (isInsideScrollableSurface(e.target)) return;

      const now = performance.now();
      if (now < scrollLockUntilRef.current || isTransitioning) {
        scrollAccumRef.current = 0;
        return;
      }

      scrollAccumRef.current += e.deltaY;
      if (scrollAccumRef.current >= 48) {
        triggerStep(1);
      } else if (scrollAccumRef.current <= -48) {
        triggerStep(-1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (drawerOpen || route.projectSlug !== null || e.touches.length !== 1) return;
      if (isInsideScrollableSurface(e.target)) return;
      touchStartYRef.current = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null || e.changedTouches.length === 0) return;
      const deltaY = touchStartYRef.current - e.changedTouches[0].clientY;
      touchStartYRef.current = null;
      if (Math.abs(deltaY) > 52) {
        triggerStep(deltaY > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [mode, introActive, drawerOpen, route.projectSlug, route.chamber, isTransitioning, navigateToChamber]);

  // Global keyboard navigation: Up/Down scroll chapters, Left/Right cycle Hub gates, Escape steps back
  useEffect(() => {
    if (mode !== '3d' || introActive) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const isTyping =
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.isContentEditable);
      if (isTyping) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isTransitioning) {
          transitionDirector.skip();
          return;
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          return;
        }
        if (route.projectSlug) {
          audio.playTone('back');
          pushRoute('projects', null);
          setAnnouncement('Returned to Projects exhibition');
        } else if (route.chamber !== 'hub') {
          navigateToChamber('hub');
        }
        return;
      }

      if (!drawerOpen && !route.projectSlug) {
        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
          e.preventDefault();
          const next = stepChamber(route.chamber, 1);
          if (next !== route.chamber) navigateToChamber(next);
          return;
        }
        if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          e.preventDefault();
          const prev = stepChamber(route.chamber, -1);
          if (prev !== route.chamber) navigateToChamber(prev);
          return;
        }
      }

      if (route.chamber === 'hub') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          audio.playTone('hover');
          setFocusedGateIndex((idx) => cycleGateIndex(idx, 1));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          audio.playTone('hover');
          setFocusedGateIndex((idx) => cycleGateIndex(idx, -1));
        } else if (e.key === 'Enter' && targetEl === document.body) {
          e.preventDefault();
          const gate = CHAMBERS[focusedGateIndex];
          if (gate) navigateToChamber(gate.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    introActive,
    isTransitioning,
    drawerOpen,
    route.chamber,
    route.projectSlug,
    focusedGateIndex,
    audio,
    pushRoute,
    navigateToChamber,
  ]);

  const selectedProjectData = getProjectBySlug(route.projectSlug);

  const handleHoverGate = useCallback(
    (id: GateChamberId | null) => {
      setHoveredGate(id);
      if (id) {
        setFocusedGateIndex(getGateIndexById(id));
        audio.playTone('hover');
      }
    },
    [audio],
  );

  const handleToggleMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === '3d' ? 'index' : '3d';
      if (next === '3d') {
        setIntroActive(false);
      }
      setAnnouncement(next === '3d' ? 'Switched to 3D Universe mode' : 'Switched to semantic Index mode');
      return next;
    });
  }, []);

  return (
    <div className="relative min-h-screen bg-[#060505] text-[#E9E2D3]">
      {/* Accessible live region announcing chamber & view transitions */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Persistent Ultra-Minimal Floating HUD */}
      {!(mode === '3d' && introActive) && (
        <HUD
          chamber={route.chamber}
          mode={mode}
          webglSupported={capabilities.webglSupported}
          audioEnabled={audio.enabled}
          isTransitioning={isTransitioning}
          hintText=""
          onSelectChamber={(target) => navigateToChamber(target)}
          onToggleMode={handleToggleMode}
          onToggleAudio={audio.toggle}
          onSkipTransition={() => transitionDirector.skip()}
        />
      )}

      {mode === '3d' && capabilities.webglSupported ? (
        <>
          <CanvasErrorBoundary onFallback={() => setMode('index')}>
            <Suspense
              fallback={
                <div className="fixed inset-0 z-0 flex items-center justify-center bg-[#060505]">
                  <p className="font-mono-tech text-xs text-[#96A1AD]">
                    Preparing spatial environment…
                  </p>
                </div>
              }
            >
              <UniverseCanvas
                introActive={introActive}
                chamber={route.chamber}
                focusedGateIndex={focusedGateIndex}
                hoveredGate={hoveredGate}
                onHoverGate={handleHoverGate}
                onSelectGate={(id) => navigateToChamber(id)}
                selectedProject={route.projectSlug}
                hoveredProject={hoveredProject}
                onHoverProject={setHoveredProject}
                onSelectProject={(slug) => {
                  audio.playTone('select');
                  pushRoute('projects', slug);
                  setAnnouncement(`Inspecting ${getProjectBySlug(slug)?.name ?? slug}`);
                }}
                selectedSkillId={selectedSkillId}
                selectedSkillProject={selectedSkillProject}
                onSelectSkill={setSelectedSkillId}
                onSelectSkillProject={setSelectedSkillProject}
                labTab={labTab}
                capabilities={capabilities}
                reducedMotion={reducedMotion}
                paused={false}
                onContextLost={() => setMode('index')}
              />
            </Suspense>
          </CanvasErrorBoundary>

          {/* Right-Edge Minimal Scroll Progress Rail (hidden when slide-over drawer or project detail is open) */}
          {!introActive && !drawerOpen && !route.projectSlug && (
            <aside
              aria-label="Universe chapter progress"
              className="fixed top-1/2 right-5 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex"
            >
              {CHAMBER_SEQUENCE.map((id) => {
                const active = route.chamber === id;
                const info = CHAPTER_LABELS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigateToChamber(id)}
                    aria-label={`Jump to ${info.index} ${info.label}`}
                    aria-current={active ? 'step' : undefined}
                    className="group flex items-center gap-2.5 py-0.5"
                  >
                    <span
                      className={`font-mono-tech text-[10px] uppercase tracking-[0.18em] transition-opacity ${
                        active
                          ? 'text-[#E9E2D3] opacity-100'
                          : 'text-[#E9E2D3]/60 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {info.index}
                    </span>
                    <span
                      className={`block h-[1.5px] transition-all duration-300 ${
                        active
                          ? 'w-7 bg-[#D07A3C]'
                          : 'w-3 bg-[#E9E2D3]/30 group-hover:w-5 group-hover:bg-[#E9E2D3]/75'
                      }`}
                    />
                  </button>
                );
              })}
            </aside>
          )}

          {/* Intro Overlay (only if ever activated) */}
          {introActive && (
            <IntroOverlay
              onEnter={() => {
                audio.playTone('select');
                setIntroActive(false);
                setAnnouncement('Entered Main Hub of The Infinite Universe');
              }}
              onSkip={() => {
                setIntroActive(false);
                setAnnouncement('Skipped intro to Main Hub');
              }}
              onOpenIndex={() => {
                setIntroActive(false);
                setMode('index');
                setAnnouncement('Opened complete semantic Index mode');
              }}
            />
          )}

          {/* Uncluttered Borderless Chamber Overlays + On-Demand Detail Sheets */}
          {!introActive && route.chamber === 'hub' && (
            <HubOverlay
              focusedGateIndex={focusedGateIndex}
              onFocusGate={setFocusedGateIndex}
              onSelectGate={(id) => navigateToChamber(id)}
              onScrollNext={() => navigateToChamber('about')}
            />
          )}

          {!introActive && route.chamber === 'about' && (
            <AboutOverlay
              drawerOpen={drawerOpen}
              onSetDrawerOpen={setDrawerOpen}
              onNavigate={(c) => navigateToChamber(c)}
            />
          )}

          {!introActive && route.chamber === 'projects' && (
            <>
              <ProjectsOverlay
                selectedProject={route.projectSlug}
                hoveredProject={hoveredProject}
                onSelectProject={(slug) => {
                  audio.playTone('select');
                  pushRoute('projects', slug);
                }}
                onBack={() => navigateToChamber('hub')}
              />
              {selectedProjectData && (
                <DetailPanel
                  project={selectedProjectData}
                  onClose={() => {
                    audio.playTone('back');
                    pushRoute('projects', null);
                  }}
                  onSelectProject={(slug) => {
                    audio.playTone('select');
                    pushRoute('projects', slug);
                  }}
                />
              )}
            </>
          )}

          {!introActive && route.chamber === 'skills' && (
            <SkillsOverlay
              drawerOpen={drawerOpen}
              onSetDrawerOpen={setDrawerOpen}
              selectedSkillId={selectedSkillId}
              selectedProjectSlug={selectedSkillProject}
              onSelectSkill={setSelectedSkillId}
              onSelectProject={setSelectedSkillProject}
            />
          )}

          {!introActive && route.chamber === 'lab' && (
            <LabOverlay
              drawerOpen={drawerOpen}
              onSetDrawerOpen={setDrawerOpen}
              activeTab={labTab}
              onChangeTab={setLabTab}
            />
          )}

          {!introActive && route.chamber === 'archive' && (
            <ArchiveOverlay
              drawerOpen={drawerOpen}
              onSetDrawerOpen={setDrawerOpen}
            />
          )}

          {!introActive && route.chamber === 'contact' && (
            <ContactOverlay
              drawerOpen={drawerOpen}
              onSetDrawerOpen={setDrawerOpen}
            />
          )}
        </>
      ) : (
        <IndexPortfolio
          activeChamber={route.chamber}
          activeProjectSlug={route.projectSlug}
          reducedMotion={reducedMotion}
          webglSupported={capabilities.webglSupported}
          onEnter3D={() => {
            setIntroActive(false);
            setMode('3d');
          }}
        />
      )}
    </div>
  );
}
