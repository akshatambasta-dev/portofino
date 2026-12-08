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
    title: 'APPLIED AI & DATA',
    body: 'Working with real-world measurements—modeling state-wise Indian electricity grid emission factors in Python and exploring appliance-level load disaggregation.',
  },
  {
    domainIndex: 1,
    title: 'HARDWARE TO BACKEND',
    body: 'Writing C/C++ firmware for ESP32 and Arduino microcontrollers, reading AC power meters over UART, and persisting readings in Python Flask APIs with SQLite.',
  },
  {
    domainIndex: 1,
    title: 'LOCAL NETWORKS & TOOLS',
    body: 'Building offline-resilient multi-terminal Flask applications for local area networks and tabular file-to-SQL schema parsers.',
  },
  {
    domainIndex: 2,
    title: 'TESTED & PRESENTED',
    body: 'Validated through hardware builds, over a year teaching robotics at Atal Tinkering Lab, KVS National Science Exhibitions, and 1st Place at IEEE Maharashtra Section EIG 2026.',
  },
];

export const WhySystemsSection: React.FC<WhySystemsSectionProps> = ({
  reducedMotion = false,
  onSelectDomain,
}) => {
  return (
    <section
      id="thinking"
      className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-24 lg:pt-28 pb-24 lg:pb-80 z-10"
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
            ENGINEERING
            <br />
            APPROACH
          </motion.h2>
        </div>

        {/* Right Scrolling Editorial Blocks */}
        <aside className="lg:col-span-5 lg:col-start-7 flex flex-col gap-16 sm:gap-24 lg:gap-64 lg:pt-56">
          <ScrollBlock reducedMotion={reducedMotion} travel={48}>
            <p className="text-base sm:text-lg text-[#F8F1E7]/85 font-light leading-relaxed max-w-md">
              I focus on projects where software interacts with physical hardware—reading AC power sensors, automating irrigation loops, and structuring tabular data.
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
