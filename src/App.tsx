import React, { useState, useEffect, useRef } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { PersistentCanvas } from './components/three/PersistentCanvas';
import type { SceneState } from './components/three/MorphingParticles';
import { CustomCursor } from './components/layout/CustomCursor';
import { Navbar } from './components/layout/Navbar';
import { ChapterProgress } from './components/layout/ChapterProgress';
import { TheIntroduction } from './components/sections/TheIntroduction';
import { HowIThink } from './components/sections/HowIThink';
import { TheSystems } from './components/sections/TheSystems';
import { TheExperiments } from './components/sections/TheExperiments';
import { TheProof } from './components/sections/TheProof';
import { OpenChannel } from './components/sections/OpenChannel';
import { Footer } from './components/layout/Footer';
import { ProjectModal } from './components/projects/ProjectModal';
import type { ProjectCaseStudy } from './data/projects';
import { scrollStore } from './lib/scrollStore';

const SECTION_IDS = [
  'intro',
  'thinking',
  'systems',
  'experiments',
  'proof',
  'channel',
] as const;

interface LenisBridgeProps {
  onSectionChange: (section: string) => void;
  modalOpen: boolean;
}

/**
 * Syncs Lenis scroll telemetry to scrollStore, drives the top hairline progress
 * indicator at 60fps without React re-renders, tracks the active chapter, and
 * routes in-page anchor clicks through Lenis.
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

  // Pause global Lenis scroll while a case-study modal is open
  useEffect(() => {
    if (!lenis) return;
    if (modalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, modalOpen]);

  // Route all #anchor links through Lenis inertia scroll
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (!el || !lenis) return;

      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -24, duration: 1.25 });
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [lenis]);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-[#303030]/30"
      aria-hidden="true"
    >
      <div
        ref={progressBarRef}
        style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
        className="h-full w-full bg-gradient-to-r from-[#888888] via-[#D4D0C8] to-[#F0EEE8] will-change-transform"
      />
    </div>
  );
};

export const App: React.FC = () => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [force2D, setForce2D] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [activeHubIndex, setActiveHubIndex] = useState<number>(0);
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
    activeSection === 'experiments' ? 'experiments' :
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

      <div className="min-h-screen bg-[#050505] text-[#F0EEE8] relative selection:bg-[#F0EEE8]/20 selection:text-[#F0EEE8]">
        {/* Accessible Skip Link */}
        <a
          href="#intro"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[#F0EEE8] text-[#050505] font-mono text-xs font-bold rounded shadow-lg"
        >
          Skip to main content
        </a>

        {/* Persistent Single Morphing 3D Particle Canvas */}
        <PersistentCanvas
          sceneState={currentSceneState}
          reducedMotion={reducedMotion}
          force2D={force2D}
          activeHubIndex={activeHubIndex}
        />

        {/* Floating Monochromatic Smooth Cursor Marker */}
        <CustomCursor reducedMotion={reducedMotion} />

        {/* Main HUD Navigation Bar */}
        <Navbar
          force2D={force2D}
          onToggle2D={() => setForce2D((prev) => !prev)}
          activeSection={activeSection}
        />

        {/* Desktop Vertical 6-Chapter HUD Tracker */}
        <ChapterProgress activeSection={activeSection} />

        {/* Main Story Arc: 6 Chapters */}
        <main id="main-content" tabIndex={-1} className="outline-none relative z-10">
          {/* Chapter 01: The Introduction */}
          <TheIntroduction reducedMotion={reducedMotion} />

          {/* Chapter 02: How I Think */}
          <HowIThink
            reducedMotion={reducedMotion}
            selectedDomain={activeHubIndex}
            onSelectDomain={setActiveHubIndex}
          />

          {/* Chapter 03: The Systems (VoltVision & File2Base) */}
          <TheSystems
            reducedMotion={reducedMotion}
            onOpenCaseStudy={(p) => setSelectedProject(p)}
          />

          {/* Chapter 04: The Experiments (Smart Plant, DOOMSDAY, Carbon Tracker) */}
          <TheExperiments
            reducedMotion={reducedMotion}
            onOpenCaseStudy={(p) => setSelectedProject(p)}
          />

          {/* Chapter 05: The Proof (Verified Recognition & Experience) */}
          <TheProof reducedMotion={reducedMotion} />

          {/* Chapter 06: Open Channel (Direct Transmission) */}
          <OpenChannel reducedMotion={reducedMotion} />
        </main>

        {/* Deep Case Study Inspection Modal */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />

        {/* System Footer */}
        <Footer />
      </div>
    </ReactLenis>
  );
};

export default App;
