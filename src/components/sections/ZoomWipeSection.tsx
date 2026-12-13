import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'motion/react';

interface ZoomWipeSectionProps {
  reducedMotion?: boolean;
  onLightThemeTrigger?: (isLight: boolean) => void;
}

export const ZoomWipeSection: React.FC<ZoomWipeSectionProps> = ({
  reducedMotion = false,
  onLightThemeTrigger,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [wipeActive, setWipeActive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Phase 1: 0 -> 0.58 scales stage 1x -> 4x and pushes headline up
  const stageScale = useTransform(scrollYProgress, [0, 0.58], [1, 4]);
  const topLineY = useTransform(scrollYProgress, [0, 0.58], ['0%', '-110%']);
  const enterOpacity = useTransform(scrollYProgress, [0.05, 0.3, 0.58], [0.2, 0.85, 1]);
  const bottomLineY = useTransform(scrollYProgress, [0, 0.58], ['0%', '65%']);

  // Phase 2: 0.56 -> 0.96 expands center-out Soft Cream wipe curtain
  const wipeScaleX = useTransform(scrollYProgress, [0.56, 0.96], [0, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const shouldBeLight = latest >= 0.84;
    if (shouldBeLight !== wipeActive) {
      setWipeActive(shouldBeLight);
      onLightThemeTrigger?.(shouldBeLight);
    }
  });

  return (
    <section
      id="zoom-wipe"
      ref={containerRef}
      className="relative h-[230svh] lg:h-[480vh] z-10 text-[#F8F1E7]"
      aria-label="Enter System Transition"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        {/* Phase 1 Scaled Stage */}
        <motion.div
          style={reducedMotion ? undefined : { scale: stageScale }}
          className="relative w-full h-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-[72px] pb-8 flex flex-col justify-between will-change-transform origin-center"
        >
          {/* Top-left Headline */}
          <motion.h2
            style={reducedMotion ? undefined : { y: topLineY }}
            className="font-anton text-[12vw] sm:text-[11vw] lg:text-[128px] leading-[0.86] text-[#F8F1E7] will-change-transform"
          >
            ENGINEERING
            <br />
            <span className="inline-block bg-[#5B0F18] text-[#F8F1E7] px-3 py-1 mt-1">
              REAL SOLUTIONS
            </span>
          </motion.h2>

          {/* Center Muted Extended Display */}
          <motion.div
            style={reducedMotion ? undefined : { opacity: enterOpacity }}
            className="self-center text-center pointer-events-none my-auto"
          >
            <h2 className="font-extended font-extrabold text-2xl sm:text-4xl lg:text-[42px] leading-[0.95] text-[#F8F1E7]/30">
              EXPERIENCE
              <br />
              &amp; RECORD
            </h2>
          </motion.div>

          {/* Bottom-right Headline */}
          <motion.h2
            style={reducedMotion ? undefined : { y: bottomLineY }}
            className="font-anton text-[13vw] sm:text-[11vw] lg:text-[128px] leading-[0.86] text-[#F8F1E7] self-end text-right will-change-transform"
          >
            END TO END
          </motion.h2>
        </motion.div>

        {/* Phase 2 Center-Out Expanding Soft Cream Curtain */}
        <motion.div
          style={
            reducedMotion
              ? { scaleX: 1, opacity: 0 }
              : { scaleX: wipeScaleX, left: '50%', x: '-50%' }
          }
          className="pointer-events-none absolute top-0 bottom-0 w-screen bg-[#F8F1E7] origin-center will-change-transform z-20"
          aria-hidden="true"
        />
      </div>
    </section>
  );
};
