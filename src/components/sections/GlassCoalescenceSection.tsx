import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface GlassCoalescenceSectionProps {
  reducedMotion?: boolean;
  isLightTheme?: boolean;
}

/**
 * Scroll-driven transition bridge between Credentials (#proof) and Contact (#channel).
 * Provides breathing room for the background particles to coalesce into liquid streams,
 * sweep the backdrop gradient from Soft Cream (#F8F1E7) to Deep Black (#0B0B0B),
 * and form the morphing glass sculpture.
 */
export const GlassCoalescenceSection: React.FC<GlassCoalescenceSectionProps> = ({
  reducedMotion = false,
  isLightTheme = false,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const captionOpacity = useTransform(scrollYProgress, [0.04, 0.2, 0.72, 0.88], [0, 0.82, 0.82, 0]);
  const lineScale = useTransform(scrollYProgress, [0.05, 0.88], [0, 1]);

  return (
    <section
      id="convergence"
      ref={sectionRef}
      className={`relative z-10 pointer-events-none ${
        reducedMotion ? 'h-[110svh]' : 'h-[170svh] lg:h-[340vh]'
      }`}
      aria-label="Coalescence Transition"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden max-w-[1440px] mx-auto px-4 sm:px-8 pt-[78px] pb-8 flex flex-col justify-between">
        <motion.div
          style={reducedMotion ? { opacity: 0.75 } : { opacity: captionOpacity }}
          className={`flex items-start justify-between gap-4 font-mono text-[11px] uppercase tracking-wider transition-colors duration-500 ${
            isLightTheme ? 'text-[#0B0B0B]/80' : 'text-[#F8F1E7]/80'
          }`}
        >
          <div className="space-y-1.5 max-w-xs">
            <span className="inline-block px-2 py-0.5 bg-[#5B0F18] text-[#F8F1E7] font-bold">
              05 // CONVERGENCE
            </span>
            <p className="normal-case tracking-normal text-xs leading-relaxed">
              Particles coalesce into liquid and solidify into the closing glass form.
            </p>
          </div>
          <div className="hidden sm:block text-right opacity-70">
            SCROLL TO COALESCE
          </div>
        </motion.div>

        <motion.div
          style={reducedMotion ? { opacity: 0.6 } : { opacity: captionOpacity }}
          className="w-full max-w-xs self-end"
        >
          <div
            className={`h-[2px] w-full overflow-hidden transition-colors duration-500 ${
              isLightTheme ? 'bg-[#0B0B0B]/15' : 'bg-[#F8F1E7]/15'
            }`}
          >
            <motion.div
              style={reducedMotion ? { scaleX: 1 } : { scaleX: lineScale, transformOrigin: 'left center' }}
              className="h-full w-full bg-[#5B0F18] will-change-transform"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
