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
    body: 'Modeling state-wise Indian electricity grid emission factors in Python and exploring appliance-level load disaggregation from real telemetry.',
  },
  {
    domainIndex: 1,
    title: 'HARDWARE TO BACKEND',
    body: 'Writing C/C++ firmware for ESP32 and Arduino, reading AC power meters over UART, and building offline-ready Flask APIs with SQLite.',
  },
  {
    domainIndex: 2,
    title: 'TESTED IN THE FIELD',
    body: 'Validated through physical hardware builds, robotics mentorship at Atal Tinkering Lab, KVS Nationals, and 1st Place at IEEE EIG 2026.',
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

        {/* Right Scrolling Editorial Blocks (3 concise paragraphs) */}
        <aside className="lg:col-span-5 lg:col-start-7 flex flex-col gap-16 sm:gap-24 lg:gap-56 lg:pt-48">
          {pillars.map((item) => (
            <ScrollBlock
              key={item.title}
              reducedMotion={reducedMotion}
              travel={56}
              className="max-w-lg"
            >
              <div
                onMouseEnter={() => onSelectDomain?.(item.domainIndex)}
                className="group border-l-4 border-[#5B0F18] pl-6"
              >
                <h3 className="font-extended font-extrabold text-2xl sm:text-3xl lg:text-[32px] leading-[1.08] text-[#F8F1E7] mb-3.5">
                  {item.title}
                </h3>
                <p className="text-lg sm:text-xl lg:text-[21px] text-[#F8F1E7]/85 font-light leading-relaxed">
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
