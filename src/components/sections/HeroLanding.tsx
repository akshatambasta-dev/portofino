import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Layers } from 'lucide-react';
import { useLenis } from 'lenis/react';

interface HeroLandingProps {
  reducedMotion?: boolean;
}

const wordmarkLetters = [
  { char: 'A', stagger: 0 },
  { char: 'K', stagger: 1 },
  { char: 'S', stagger: 0 },
  { char: 'H', stagger: 1 },
  { char: 'A', stagger: 0 },
  { char: 'T', stagger: 1 },
];

export const HeroLanding: React.FC<HeroLandingProps> = ({ reducedMotion = false }) => {
  const [curtainDone, setCurtainDone] = useState(reducedMotion);
  const lenis = useLenis();

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setTimeout(() => setCurtainDone(true), 1250);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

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
      className="relative min-h-screen w-full flex flex-col justify-between pt-[64px] pb-6 sm:pb-8 px-4 sm:px-8 max-w-[1440px] mx-auto z-10 overflow-hidden"
      aria-label="Hero Landing"
    >
      {/* Lenis Preloader Curtain Wipe (pink top curtain sliding upward to reveal inverted wordmark) */}
      {!reducedMotion && !curtainDone && (
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: '-100%' }}
          transition={{ duration: 1.05, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#ff98a2] pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Upper Wordmark & Extended Subheading */}
      <div className="relative pt-2 sm:pt-4">
        {/* Giant Full-Width Staggered Wordmark (matches LENIS SVG wordmark wipe) */}
        <div
          className={`relative z-50 w-full select-none ${
            !curtainDone ? 'mix-blend-difference text-[#ff98a2]' : 'text-[#ff98a2]'
          }`}
        >
          <div className="grid grid-cols-6 gap-1 sm:gap-2 w-full items-start leading-[0.82]">
            {wordmarkLetters.map((item, idx) => (
              <motion.span
                key={idx}
                initial={
                  reducedMotion
                    ? false
                    : { y: item.stagger === 1 ? '48%' : '-8%', opacity: 0.9 }
                }
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 1.35,
                  delay: 0.1 + idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-anton text-center block text-[21vw] sm:text-[18.5vw] xl:text-[245px] tracking-[-0.02em] leading-[0.82]"
              >
                {item.char}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Right-aligned Extended Subheading ("SMOOTH SCROLL" -> "SIGNAL & SYSTEMS") */}
        <div className="mt-3 sm:mt-4 flex justify-end overflow-hidden">
          <motion.h2
            initial={reducedMotion ? false : { y: '180%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 1.45, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="font-extended font-extrabold text-xl sm:text-3xl lg:text-[42px] tracking-[-0.03em] text-white text-right leading-none"
          >
            SIGNAL &amp; SYSTEMS
          </motion.h2>
        </div>
      </div>

      {/* Bottom Bar (exact Lenis bottom grid: Scroll prompt + 2-line caption + 2 pink pill CTAs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pt-12">
        {/* Bottom-left: Scroll prompt + masked 2-line intro */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
          <div className="sm:col-span-2 overflow-hidden">
            <motion.button
              onClick={() => scrollTo('thinking')}
              initial={reducedMotion ? false : { y: '180%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 1.25, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="font-anton text-lg sm:text-xl leading-[0.95] text-white text-left hover:text-[#ff98a2] transition-colors"
            >
              SCROLL
              <br />
              TO EXPLORE
            </motion.button>
          </div>

          <h1 className="sm:col-span-4 font-mono text-[11px] sm:text-xs uppercase tracking-wider leading-relaxed text-white/90">
            <span className="block overflow-hidden">
              <motion.span
                initial={reducedMotion ? false : { y: '180%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.3, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                AI · SOFTWARE · EMBEDDED HARDWARE
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={reducedMotion ? false : { y: '180%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.3, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="block text-white/75 underline decoration-[#ff98a2]/60 underline-offset-4"
              >
                BY AKSHAT AMBASTA · SAII PUNE
              </motion.span>
            </span>
          </h1>
        </div>

        {/* Bottom-right: Two rounded-xl pink pill CTAs matching Lenis DOCUMENTATION / SHOWCASE */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <motion.button
            onClick={() => scrollTo('systems')}
            initial={reducedMotion ? false : { y: '100%', opacity: 0.35 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 1.35, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lenis-pill-btn group flex items-center gap-3 bg-[#ff98a2] text-black rounded-[12px] p-1.5 pr-4 transition-colors"
          >
            <span className="w-9 h-9 rounded-[8px] bg-black text-white flex items-center justify-center shrink-0 transition-transform group-hover:scale-95">
              <Layers className="w-4 h-4" />
            </span>
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase flex-1 text-center">
              EXPLORE SYSTEMS
            </span>
          </motion.button>

          <motion.button
            onClick={() => scrollTo('channel')}
            initial={reducedMotion ? false : { y: '100%', opacity: 0.35 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 1.35, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lenis-pill-btn group flex items-center gap-3 bg-[#ff98a2] text-black rounded-[12px] p-1.5 pr-4 transition-colors"
          >
            <span className="w-9 h-9 rounded-[8px] bg-black text-white flex items-center justify-center shrink-0 transition-transform group-hover:scale-95">
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase flex-1 text-center">
              OPEN CHANNEL
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
};
