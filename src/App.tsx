import React, { useState, useEffect, useRef } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { PersistentCanvas } from './components/three/PersistentCanvas';
import type { SceneState } from './components/three/MorphingParticles';
import { CustomCursor } from './components/layout/CustomCursor';
import { Navbar } from './components/layout/Navbar';
import { HeroLanding } from './components/sections/HeroLanding';
import { WhySystemsSection } from './components/sections/WhySystemsSection';
import { HorizontalShowcaseSection } from './components/sections/HorizontalShowcaseSection';
import { ZoomWipeSection } from './components/sections/ZoomWipeSection';
import { DiagonalDeckSection } from './components/sections/DiagonalDeckSection';
import { LenisFooter } from './components/sections/LenisFooter';
import { ProjectModal } from './components/projects/ProjectModal';
import type { ProjectCaseStudy } from './data/projects';
import { scrollStore } from './lib/scrollStore';

const SECTION_IDS = [
  'intro',
  'thinking',
  'systems',
  'proof',
  'channel',
] as const;

interface LenisBridgeProps {
  onSectionChange: (section: string) => void;
  modalOpen: boolean;
}

/**
 * Syncs Lenis scroll telemetry to scrollStore, updates the persistent 4px
 * top progress bar at 60fps, tracks the active chapter, and intercepts #hash links.
 */
const LenisBridge: React.FC<LenisBridgeProps> = ({ onSectionChange, modalOpen }) => {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lastSectionRef = useRef<string>('intro');

  const lenis = useLenis((instance) => {
    scrollStore.scroll = instance.scroll;
    scrollStore.limit = instance.limit || 1;
    scrollStore.progress = instance.progress;
    scrollStore.velocity = instance.velocity;
    scrollStore.direction = instance.direction;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${instance.progress})`;
    }

    const scrollPos = instance.scroll + window.innerHeight * 0.42;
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
  });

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
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [force2D, setForce2D] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [activeHubIndex, setActiveHubIndex] = useState<number>(0);
  const [isLightTheme, setIsLightTheme] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setReducedMotion(true);
    }
  }, []);

  const currentSceneState: SceneState = (
    activeSection === 'intro' ? 'intro' :
    activeSection === 'thinking' ? 'thinking' :
    activeSection === 'systems' ? 'systems' :
    activeSection === 'proof' ? 'proof' :
    'channel'
  );

  return (
    <ReactLenis
      root
      options={{
        lerp: reducedMotion ? 1 : 0.085,
        duration: reducedMotion ? 0 : 1.35,
        smoothWheel: !reducedMotion,
        syncTouch: !reducedMotion,
      }}
    >
      <LenisBridge
        onSectionChange={setActiveSection}
        modalOpen={!!selectedProject}
      />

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

        {/* Fixed WebGL Particle Core & Radial Glow Backdrop */}
        <PersistentCanvas
          sceneState={currentSceneState}
          reducedMotion={reducedMotion}
          force2D={force2D}
          activeHubIndex={activeHubIndex}
          isLightTheme={isLightTheme}
        />

        {/* Custom Cursor */}
        <CustomCursor reducedMotion={reducedMotion} isLightTheme={isLightTheme} />

        {/* Fixed Blur Header */}
        <Navbar
          force2D={force2D}
          onToggle2D={() => setForce2D((prev) => !prev)}
          activeSection={activeSection}
          isLightTheme={isLightTheme}
        />

        {/* Lenis-Structured 6-Act Landing Page */}
        <main id="main-content" tabIndex={-1} className="outline-none relative z-10">
          {/* Act 01: Preloader Curtain + Staggered AKSHAT Wordmark Hero */}
          <HeroLanding reducedMotion={reducedMotion} />

          {/* Act 02: Sticky Split Editorial ("HOW I THINK & BUILD?") */}
          <WhySystemsSection
            reducedMotion={reducedMotion}
            onSelectDomain={setActiveHubIndex}
          />

          {/* Act 03: Intro Grid + Pinned Horizontal Project Showcase Track */}
          <HorizontalShowcaseSection
            reducedMotion={reducedMotion}
            onOpenCaseStudy={(p) => setSelectedProject(p)}
          />

          {/* Act 04: Two-Phase Scale Zoom ("ENTER AKSHAT") + Center-Out Theme Wipe */}
          <ZoomWipeSection
            reducedMotion={reducedMotion}
            onLightThemeTrigger={setIsLightTheme}
          />

          {/* Act 05: Light Theme Editorial + 7-Card Diagonal Frosted Cascade */}
          <DiagonalDeckSection reducedMotion={reducedMotion} />
        </main>

        {/* Act 06: Lenis-Style Footer + Contact Modal */}
        <LenisFooter />

        {/* Deep Case Study Inspection Modal */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </ReactLenis>
  );
};

export default App;
