import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';

interface ScrollBlockProps {
  children: React.ReactNode;
  className?: string;
  reducedMotion?: boolean;
  /** Offset distance in px for vertical scrub travel */
  travel?: number;
  /** Subtle scale-in from 0.96 -> 1 on entry */
  scaleIn?: boolean;
}

/**
 * Architectural block container with continuous scroll-linked progress animation
 * inspired by Lenis editorial layouts. Responds visibly as the block enters and
 * crosses the viewport rather than firing a single static fade.
 */
export const ScrollBlock: React.FC<ScrollBlockProps> = ({
  children,
  className = '',
  reducedMotion = false,
  travel = 40,
  scaleIn = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.94', 'start 0.38'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.4,
  });

  const y = useTransform(smoothProgress, [0, 1], [travel, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.35, 1], [0.08, 0.72, 1]);
  const scale = useTransform(smoothProgress, [0, 1], [scaleIn ? 0.965 : 1, 1]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ y, opacity, scale, willChange: 'transform, opacity' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SectionDividerBlockProps {
  chapter: string;
  title: string;
  subtitle: string;
  active?: boolean;
  reducedMotion?: boolean;
}

/**
 * Crisp horizontal rule & chapter telemetry bar that expands across the viewport
 * as you scroll into each section block.
 */
export const SectionDividerBlock: React.FC<SectionDividerBlockProps> = ({
  chapter,
  title,
  subtitle,
  active = false,
  reducedMotion = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.92', 'start 0.5'],
  });

  const lineScaleX = useSpring(
    useTransform(scrollYProgress, [0, 1], [0.15, 1]),
    { stiffness: 160, damping: 26 }
  );

  return (
    <div ref={ref} className="mb-12 sm:mb-16">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#A9A9A9] pb-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
              active ? 'bg-[#F0EEE8] shadow-[0_0_8px_rgba(240,238,232,0.8)]' : 'bg-[#707070]'
            }`}
          />
          <span className="tracking-widest uppercase text-[#D4D0C8]">
            {chapter} // {title}
          </span>
        </div>
        <span className="text-[10px] sm:text-[11px] text-[#888888]">{subtitle}</span>
      </div>

      {/* Scrubbed hairline divider */}
      <div className="relative h-[1px] w-full bg-[#303030]/40 overflow-hidden">
        {reducedMotion ? (
          <div className="h-full w-full bg-[#505050]" />
        ) : (
          <motion.div
            style={{ scaleX: lineScaleX, transformOrigin: 'left center' }}
            className="h-full w-full bg-gradient-to-r from-[#F0EEE8]/70 via-[#888888]/60 to-[#303030]"
          />
        )}
      </div>
    </div>
  );
};

interface ParallaxColumnProps {
  children: React.ReactNode;
  className?: string;
  offsetY?: number;
  reducedMotion?: boolean;
}

/**
 * Subtle vertical parallax column for split-block layouts (e.g., narrative vs telemetry panel).
 */
export const ParallaxColumn: React.FC<ParallaxColumnProps> = ({
  children,
  className = '',
  offsetY = 24,
  reducedMotion = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [offsetY, -offsetY]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div ref={ref} style={{ y, willChange: 'transform' }} className={className}>
      {children}
    </motion.div>
  );
};
