import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Compass, Layers } from 'lucide-react';
import { useLenis } from 'lenis/react';

interface HeroLandingProps {
  reducedMotion?: boolean;
  introReady?: boolean;
  onOpenExplore?: () => void;
}

const wordmarkLetters = [
  { char: 'A', stagger: 0 },
  { char: 'K', stagger: 1 },
  { char: 'S', stagger: 0 },
  { char: 'H', stagger: 1 },
  { char: 'A', stagger: 0 },
  { char: 'T', stagger: 1 },
];

export const HeroLanding: React.FC<HeroLandingProps> = ({
  reducedMotion = false,
  introReady = true,
  onOpenExplore,
}) => {
  const [activeShape, setActiveShape] = useState<number>(0);
  const lenis = useLenis();

  const jumpShape = (index: number) => {
    setActiveShape(index);
    window.dispatchEvent(new CustomEvent('spring-shape-jump', { detail: { index } }));
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { duration: 1.4 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="intro"
      className="relative min-h-[100svh] lg:min-h-screen w-full flex flex-col justify-between pt-[calc(64px+env(safe-area-inset-top,0px))] pb-[max(24px,env(safe-area-inset-bottom,24px))] sm:pb-8 px-4 sm:px-8 max-w-[1440px] mx-auto z-10 overflow-hidden"
      aria-label="Hero Landing"
    >
      {/* Upper Wordmark & Extended Subheading */}
      <div className="relative pt-2 sm:pt-4">
        {/* Giant Full-Width Staggered Wordmark */}
        <div className="relative z-50 w-full select-none text-[#F8F1E7]">
          <div className="grid grid-cols-6 gap-1 sm:gap-2 w-full items-start leading-[0.82]">
            {wordmarkLetters.map((item, idx) => (
              <motion.span
                key={idx}
                initial={
                  reducedMotion
                    ? false
                    : { y: item.stagger === 1 ? '48%' : '-8%', opacity: 0.9 }
                }
                animate={
                  introReady
                    ? { y: '0%', opacity: 1 }
                    : { y: item.stagger === 1 ? '48%' : '-8%', opacity: 0.9 }
                }
                transition={{
                  duration: 1.2,
                  delay: idx * 0.045,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-anton text-center block text-[21vw] sm:text-[18.5vw] xl:text-[245px] tracking-[-0.02em] leading-[0.82]"
              >
                {item.char}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Right-aligned Extended Subheading + Subtle Swarm Shape Controls */}
        <div className="mt-3 sm:mt-4 flex flex-col items-end gap-2.5 overflow-hidden">
          <motion.h2
            initial={reducedMotion ? false : { y: '180%' }}
            animate={introReady ? { y: '0%' } : { y: '180%' }}
            transition={{ duration: 1.25, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="font-extended font-extrabold text-xl sm:text-3xl lg:text-[42px] tracking-[-0.03em] text-[#F8F1E7] text-right leading-none"
          >
            AI &amp; SOFTWARE ENGINEERING
          </motion.h2>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-end gap-1.5 font-mono text-[10px]"
          >
            {(['WAVE', 'SPHERE', 'GYROID'] as const).map((label, idx) => (
              <button
                key={label}
                onClick={() => jumpShape(idx)}
                className={`px-2.5 py-1.5 sm:py-0.5 rounded border transition-colors ${
                  activeShape === idx
                    ? 'bg-[#5B0F18] border-[#5B0F18] text-[#F8F1E7]'
                    : 'bg-[#0B0B0B]/70 border-[#F8F1E7]/20 text-[#F8F1E7]/65 hover:border-[#F8F1E7]/50 hover:text-[#F8F1E7]'
                }`}
              >
                {label}
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pt-12">
        {/* Bottom-left: Scroll prompt + masked 2-line intro */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
          <div className="sm:col-span-2 overflow-hidden">
            <motion.button
              onClick={() => scrollTo('thinking')}
              initial={reducedMotion ? false : { y: '180%' }}
              animate={introReady ? { y: '0%' } : { y: '180%' }}
              transition={{ duration: 1.1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="font-anton text-lg sm:text-xl leading-[0.95] text-[#F8F1E7] text-left hover:text-[#5B0F18] transition-colors"
            >
              SCROLL
              <br />
              DOWN
            </motion.button>
          </div>

          <h1 className="sm:col-span-4 font-mono text-[11px] sm:text-xs tracking-wider leading-relaxed text-[#F8F1E7]/90">
            <span className="block overflow-hidden">
              <motion.span
                initial={reducedMotion ? false : { y: '180%' }}
                animate={introReady ? { y: '0%' } : { y: '180%' }}
                transition={{ duration: 1.15, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Artificial Intelligence, Software, and IoT
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={reducedMotion ? false : { y: '180%' }}
                animate={introReady ? { y: '0%' } : { y: '180%' }}
                transition={{ duration: 1.15, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="block text-[#F8F1E7]/75 underline decoration-[#5B0F18] decoration-2 underline-offset-4"
              >
                B.Sc. AI Student at SAII, Pune
              </motion.span>
            </span>
          </h1>
        </div>

        {/* Bottom-right: Rounded-xl Burgundy Wine pill CTAs */}
        <div
          className={`lg:col-span-6 grid grid-cols-1 gap-2.5 lg:gap-3 ${
            onOpenExplore ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          <motion.button
            onClick={() => scrollTo('systems')}
            initial={reducedMotion ? false : { y: '100%', opacity: 0.35 }}
            animate={introReady ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.35 }}
            transition={{ duration: 1.15, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lenis-pill-btn group flex items-center gap-2.5 bg-[#5B0F18] text-[#F8F1E7] hover:text-[#0B0B0B] rounded-[12px] p-1.5 pr-3 border border-[#F8F1E7]/15 transition-colors"
          >
            <span className="w-9 h-9 rounded-[8px] bg-[#0B0B0B] text-[#F8F1E7] flex items-center justify-center shrink-0 transition-transform group-hover:scale-95">
              <Layers className="w-4 h-4" />
            </span>
            <span className="font-mono text-[10.5px] xl:text-[11px] font-bold tracking-wider uppercase flex-1 text-center whitespace-nowrap">
              VIEW PROJECTS
            </span>
          </motion.button>

          {onOpenExplore && (
            <motion.button
              onClick={onOpenExplore}
              initial={reducedMotion ? false : { y: '100%', opacity: 0.35 }}
              animate={introReady ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.35 }}
              transition={{ duration: 1.15, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="lenis-pill-btn group flex items-center gap-2.5 bg-[#5B0F18] text-[#F8F1E7] hover:text-[#0B0B0B] rounded-[12px] p-1.5 pr-3 border border-[#F8F1E7]/15 transition-colors"
            >
              <span className="w-9 h-9 rounded-[8px] bg-[#0B0B0B] text-[#F8F1E7] flex items-center justify-center shrink-0 transition-transform group-hover:scale-95">
                <Compass className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              </span>
              <span className="font-mono text-[10.5px] xl:text-[11px] font-bold tracking-wider uppercase flex-1 text-center whitespace-nowrap">
                EXPLORE SITES
              </span>
            </motion.button>
          )}

          <motion.button
            onClick={() => scrollTo('channel')}
            initial={reducedMotion ? false : { y: '100%', opacity: 0.35 }}
            animate={introReady ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.35 }}
            transition={{ duration: 1.15, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lenis-pill-btn group flex items-center gap-2.5 bg-[#5B0F18] text-[#F8F1E7] hover:text-[#0B0B0B] rounded-[12px] p-1.5 pr-3 border border-[#F8F1E7]/15 transition-colors"
          >
            <span className="w-9 h-9 rounded-[8px] bg-[#0B0B0B] text-[#F8F1E7] flex items-center justify-center shrink-0 transition-transform group-hover:scale-95">
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
            <span className="font-mono text-[10.5px] xl:text-[11px] font-bold tracking-wider uppercase flex-1 text-center whitespace-nowrap">
              GET IN TOUCH
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
};
