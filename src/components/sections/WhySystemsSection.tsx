import React from 'react';
import { motion } from 'motion/react';
import { ScrollBlock } from '../motion/ScrollPrimitives';

interface WhySystemsSectionProps {
  reducedMotion?: boolean;
  onSelectDomain?: (index: number) => void;
}

const pillars = [
  {
    domainIndex: 0,
    title: 'INTELLIGENCE & DATA',
    body: 'Turning noisy physical sensor signals into structured, actionable telemetry. From empirical Indian regional electricity grid emission factors to non-intrusive electrical load disaggregation concepts.',
  },
  {
    domainIndex: 1,
    title: 'ONE SYSTEM, EVERY LAYER',
    body: 'Ideas become useful when they become systems. Whether writing C/C++ firmware for ESP32 and Arduino, Flask REST gateways, or SQLite time-series schemas—every layer is built as one continuum.',
  },
  {
    domainIndex: 1,
    title: 'DETERMINISTIC INTERFACES',
    body: 'Architecting offline-resilient LAN escape-room state engines, real-time AC wattage dashboards, and schema ingestion pipelines that stay crisp under real-world constraints.',
  },
  {
    domainIndex: 2,
    title: 'SHIPPED IN PROTOTYPES',
    body: 'Tested on physical test benches, robotics workshops at Atal Tinkering Lab, KVS National Science Exhibitions, and validated with 1st Place at IEEE Maharashtra Section EIG Pitch 2026.',
  },
];

export const WhySystemsSection: React.FC<WhySystemsSectionProps> = ({
  reducedMotion = false,
  onSelectDomain,
}) => {
  return (
    <section
      id="thinking"
      className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-28 pb-40 lg:pb-80 z-10"
      aria-label="How I Think and Build"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
        {/* Left Sticky Column (matches lenis.dev "WHY SMOOTH SCROLL?") */}
        <div className="lg:col-span-5 lg:col-start-2 lg:sticky lg:top-[33%] lg:self-start">
          <motion.h2
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="font-anton text-[54px] sm:text-[76px] lg:text-[92px] leading-[0.88] text-[#F8F1E7]"
          >
            HOW I
            <br />
            THINK &amp;
            <br />
            BUILD?
          </motion.h2>
        </div>

        {/* Right Scrolling Editorial Blocks */}
        <aside className="lg:col-span-5 lg:col-start-7 flex flex-col gap-24 lg:gap-64 lg:pt-56">
          <ScrollBlock reducedMotion={reducedMotion} travel={48}>
            <p className="text-base sm:text-lg text-[#F8F1E7]/85 font-light leading-relaxed max-w-md">
              Software shouldn&apos;t live isolated from physical reality. As a B.Sc. Artificial Intelligence student at SAII Pune, I build where code meets voltage, sensors, and human coordination.
            </p>
          </ScrollBlock>

          {pillars.map((item) => (
            <ScrollBlock
              key={item.title}
              reducedMotion={reducedMotion}
              travel={56}
              className="max-w-md"
            >
              <div
                onMouseEnter={() => onSelectDomain?.(item.domainIndex)}
                className="group border-l-4 border-[#5B0F18] pl-5"
              >
                <h3 className="font-extended font-extrabold text-xl sm:text-2xl lg:text-[26px] leading-[1.1] text-[#F8F1E7] mb-3">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-[#F8F1E7]/75 font-light leading-relaxed">
                  {item.body}
                </p>
              </div>
            </ScrollBlock>
          ))}
        </aside>
      </div>
    </section>
  );
};
