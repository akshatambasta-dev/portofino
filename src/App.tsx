import React, { Suspense, lazy, useState, useEffect, useRef, useCallback } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import type { SceneState } from './components/three/MorphingParticles';
import { CustomCursor } from './components/layout/CustomCursor';
import { Navbar } from './components/layout/Navbar';
import { GlassSculptureLoader } from './components/loading/GlassSculptureLoader';
import { HeroLanding } from './components/sections/HeroLanding';
import { projects } from './data/projects';
import type { ProjectCaseStudy } from './data/projects';
import { scrollStore } from './lib/scrollStore';

const loadPersistentCanvas = () => import('./components/three/PersistentCanvas');
const LazyPersistentCanvas = lazy(() =>
  loadPersistentCanvas().then((m) => ({ default: m.PersistentCanvas }))
);
const LazyWhySystemsSection = lazy(() =>
  import('./components/sections/WhySystemsSection').then((m) => ({ default: m.WhySystemsSection }))
);
const LazyHorizontalShowcaseSection = lazy(() =>
  import('./components/sections/HorizontalShowcaseSection').then((m) => ({
    default: m.HorizontalShowcaseSection,
  }))
);
const LazyZoomWipeSection = lazy(() =>
  import('./components/sections/ZoomWipeSection').then((m) => ({ default: m.ZoomWipeSection }))
);
const LazyDiagonalDeckSection = lazy(() =>
  import('./components/sections/DiagonalDeckSection').then((m) => ({
    default: m.DiagonalDeckSection,
  }))
);
const LazyGlassCoalescenceSection = lazy(() =>
  import('./components/sections/GlassCoalescenceSection').then((m) => ({
    default: m.GlassCoalescenceSection,
  }))
);
const LazyLenisFooter = lazy(() =>
  import('./components/sections/LenisFooter').then((m) => ({ default: m.LenisFooter }))
);
const LazyProjectModal = lazy(() =>
  import('./components/projects/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);
const LazyExplorePage = lazy(() =>
  import('./components/explore/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);

const SECTION_IDS = [
  'intro',
  'thinking',
  'systems',
  'proof',
  'convergence',
  'channel',
] as const;

interface LenisBridgeProps {
  onSectionChange: (section: string) => void;
  onLightThemeChange: (isLight: boolean) => void;
  onConvergenceActiveChange: (active: boolean) => void;
  modalOpen: boolean;
}

/**
 * Syncs Lenis scroll telemetry to scrollStore, updates the persistent 4px
 * top progress bar at 60fps, tracks the active chapter, coordinates
 * light <-> dark transitions and particle coalescence progress, and intercepts #hash links.
 */
const LenisBridge: React.FC<LenisBridgeProps> = ({
  onSectionChange,
  onLightThemeChange,
  onConvergenceActiveChange,
  modalOpen,
}) => {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lastSectionRef = useRef<string>('intro');
  const lastLightRef = useRef<boolean>(false);
  const lastConvActiveRef = useRef<boolean>(false);

  const syncScrollTelemetry = useCallback(
    (scrollY: number, limit: number, progress: number, velocity: number, direction: number) => {
      scrollStore.scroll = scrollY;
      scrollStore.limit = limit || 1;
      scrollStore.progress = progress;
      scrollStore.velocity = velocity;
      scrollStore.direction = direction;

      const convEl = document.getElementById('convergence');
      let convergence = 0;
      if (convEl) {
        const start = Math.max(0, convEl.offsetTop - window.innerHeight * 0.2);
        const end = Math.max(
          start + 1,
          convEl.offsetTop + convEl.offsetHeight - window.innerHeight * 0.88
        );
        convergence = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
      }
      scrollStore.convergence = convergence;

      const convActive = convergence > 0.08;
      if (convActive !== lastConvActiveRef.current) {
        lastConvActiveRef.current = convActive;
        onConvergenceActiveChange(convActive);
      }

      const zoomEl = document.getElementById('zoom-wipe');
      let zoomPassed = false;
      if (zoomEl) {
        const zoomTravel = Math.max(1, zoomEl.offsetHeight - window.innerHeight);
        const zoomFrac = (scrollY - zoomEl.offsetTop) / zoomTravel;
        zoomPassed = zoomFrac >= 0.84;
      }

      const shouldBeLight = zoomPassed && convergence < 0.36;
      if (shouldBeLight !== lastLightRef.current) {
        lastLightRef.current = shouldBeLight;
        onLightThemeChange(shouldBeLight);
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      const scrollPos = scrollY + window.innerHeight * 0.42;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.offsetTop <= scrollPos) {
          if (lastSectionRef.current !== SECTION_IDS[i]) {
            lastSectionRef.current = SECTION_IDS[i];
            onSectionChange(SECTION_IDS[i]);
          }
          break;
        }
      }
    },
    [onConvergenceActiveChange, onLightThemeChange, onSectionChange]
  );

  const lenis = useLenis((instance) => {
    syncScrollTelemetry(
      instance.scroll,
      instance.limit,
      instance.progress,
      instance.velocity,
      instance.direction
    );
  });

  useEffect(() => {
    const onNativeScroll = () => {
      const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollY = window.scrollY;
      syncScrollTelemetry(scrollY, limit, scrollY / limit, 0, scrollStore.direction);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => window.removeEventListener('scroll', onNativeScroll);
  }, [syncScrollTelemetry]);

  useEffect(() => {
    if (!lenis) return;
    if (modalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, modalOpen]);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (!el || !lenis) return;

      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.35 });
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [lenis]);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[4px] z-[100] pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={progressBarRef}
        style={{ transform: 'scaleX(0)', transformOrigin: '0 50%' }}
        className="h-full w-full bg-[#5B0F18] will-change-transform"
      />
    </div>
  );
};

export const App: React.FC = () => {
  const [routePath, setRoutePath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const isExplorePage = routePath === '/explore' || routePath === '/explore/';

  const [isLoading, setIsLoading] = useState<boolean>(() => !isExplorePage);
  const [sceneMountReady, setSceneMountReady] = useState<boolean>(() => isExplorePage);
  const [loaderExiting, setLoaderExiting] = useState<boolean>(false);
  const [belowFoldReady, setBelowFoldReady] = useState<boolean>(() => isExplorePage);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [force2D, setForce2D] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [activeHubIndex, setActiveHubIndex] = useState<number>(0);
  const [isLightTheme, setIsLightTheme] = useState<boolean>(false);
  const [convergenceActive, setConvergenceActive] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(() => {
    if (typeof window === 'undefined') return null;
    const id = new URLSearchParams(window.location.search).get('project');
    return id ? projects.find((p) => p.id === id) ?? null : null;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setReducedMotion(true);
    }
  }, []);

  // Sync modal state & /explore route with browser Back/Forward
  useEffect(() => {
    const handlePopState = () => {
      setRoutePath(window.location.pathname);
      const id = new URLSearchParams(window.location.search).get('project');
      setSelectedProject(id ? projects.find((p) => p.id === id) ?? null : null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToExplore = useCallback(() => {
    setIsLoading(false);
    setIsLightTheme(false);
    setConvergenceActive(false);
    window.history.pushState({}, '', '/explore');
    setRoutePath('/explore');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToHomeSection = useCallback((sectionId?: string) => {
    setSceneMountReady(true);
    setBelowFoldReady(true);
    setIsLightTheme(false);
    setConvergenceActive(false);
    window.history.pushState({}, '', '/');
    setRoutePath('/');
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleLoaderShaderReady = useCallback(() => {
    // Prefetch heavy Three.js & below-fold chunks over network only after loader frame 1 paints
    void loadPersistentCanvas();
  }, []);

  const handleLoaderWarmScene = useCallback(() => {
    setSceneMountReady(true);
    setBelowFoldReady(true);
  }, []);

  const handleLoaderExiting = useCallback(() => {
    setLoaderExiting(true);
    setSceneMountReady(true);
    setBelowFoldReady(true);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
    setSceneMountReady(true);
    setBelowFoldReady(true);
  }, []);

  const openProjectModal = (project: ProjectCaseStudy) => {
    setSelectedProject(project);
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.id);
    window.history.pushState({ project: project.id }, '', url.toString());
  };

  const closeProjectModal = () => {
    setSelectedProject(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.pushState({}, '', url.toString());
    }
  };

  const currentSceneState: SceneState = (
    activeSection === 'intro' ? 'intro' :
    activeSection === 'thinking' ? 'thinking' :
    activeSection === 'systems' ? 'systems' :
    activeSection === 'proof' || activeSection === 'convergence' ? 'proof' :
    'channel'
  );

  return (
    <ReactLenis
      root
      options={{
        lerp: reducedMotion ? 1 : 0.085,
        duration: reducedMotion ? 0 : 1.35,
        smoothWheel: !reducedMotion,
        syncTouch: false,
      }}
    >
      <LenisBridge
        onSectionChange={setActiveSection}
        onLightThemeChange={setIsLightTheme}
        onConvergenceActiveChange={setConvergenceActive}
        modalOpen={!!selectedProject || isLoading}
      />

      {isLoading && (
        <GlassSculptureLoader
          reducedMotion={reducedMotion}
          onShaderReady={handleLoaderShaderReady}
          onWarmScene={handleLoaderWarmScene}
          onExiting={handleLoaderExiting}
          onComplete={handleLoadingComplete}
        />
      )}

      <div
        className={`min-h-screen relative transition-colors duration-500 ${
          isLightTheme ? 'theme-light bg-transparent' : 'theme-dark bg-transparent'
        }`}
      >
        {/* Accessible Skip Link */}
        <a
          href="#intro"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-[110] px-4 py-2 bg-[#5B0F18] text-[#F8F1E7] font-mono text-xs font-bold rounded shadow-lg"
        >
          Skip to main content
        </a>

        {/* Fixed WebGL Particle Core & Radial Glow Backdrop (mounted cleanly once loader warms) */}
        {!isExplorePage && sceneMountReady && (
          <Suspense fallback={null}>
            <LazyPersistentCanvas
              sceneState={currentSceneState}
              reducedMotion={reducedMotion}
              force2D={force2D}
              activeHubIndex={activeHubIndex}
              isLightTheme={isLightTheme}
              convergenceActive={convergenceActive}
              deferSphereCompile={isLoading || activeSection === 'intro'}
              paused={isLoading && !loaderExiting}
            />
          </Suspense>
        )}

        {/* Custom Cursor */}
        <CustomCursor reducedMotion={reducedMotion} isLightTheme={isLightTheme} />

        {/* Fixed Blur Header */}
        <Navbar
          force2D={force2D}
          onToggle2D={() => setForce2D((prev) => !prev)}
          activeSection={activeSection}
          isLightTheme={isLightTheme}
          isExplorePage={isExplorePage}
          onNavigateExplore={navigateToExplore}
          onNavigateHomeSection={navigateToHomeSection}
        />

        {isExplorePage ? (
          <main id="main-content" tabIndex={-1} className="outline-none relative z-10">
            <Suspense fallback={<div className="min-h-screen bg-[#0B0B0B]" />}>
              <LazyExplorePage
                onBackToPortfolio={() => navigateToHomeSection()}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </main>
        ) : (
          <>
            {/* Lenis-Structured 6-Act Landing Page */}
            <main id="main-content" tabIndex={-1} className="outline-none relative z-10">
              {/* Act 01: Staggered AKSHAT Wordmark Hero */}
              <HeroLanding
                reducedMotion={reducedMotion}
                introReady={!isLoading}
                onOpenExplore={navigateToExplore}
              />

              {belowFoldReady && (
                <Suspense fallback={null}>
                  {/* Act 02: Sticky Split Editorial ("HOW I THINK & BUILD?") */}
                  <LazyWhySystemsSection
                    reducedMotion={reducedMotion}
                    onSelectDomain={setActiveHubIndex}
                  />

                  {/* Act 03: Intro Grid + Pinned Horizontal Project Showcase Track */}
                  <LazyHorizontalShowcaseSection
                    reducedMotion={reducedMotion}
                    onOpenCaseStudy={openProjectModal}
                  />

                  {/* Act 04: Two-Phase Scale Zoom + Center-Out Theme Wipe */}
                  <LazyZoomWipeSection reducedMotion={reducedMotion} />

                  {/* Act 05: Light Theme Editorial + 7-Card Diagonal Frosted Cascade */}
                  <LazyDiagonalDeckSection reducedMotion={reducedMotion} />

                  {/* Act 05B: Scroll Convergence Bridge (Particles -> Liquid -> Glass + Cream -> Black Gradient) */}
                  <LazyGlassCoalescenceSection
                    reducedMotion={reducedMotion}
                    isLightTheme={isLightTheme}
                  />
                </Suspense>
              )}
            </main>

            {belowFoldReady && (
              <Suspense fallback={null}>
                {/* Act 06: Footer + Contact Modal */}
                <LazyLenisFooter onOpenExplore={navigateToExplore} />
              </Suspense>
            )}
          </>
        )}

        {/* Deep Case Study Inspection Modal */}
        {selectedProject && (
          <Suspense fallback={null}>
            <LazyProjectModal
              project={selectedProject}
              onClose={closeProjectModal}
            />
          </Suspense>
        )}
      </div>
    </ReactLenis>
  );
};

export default App;
