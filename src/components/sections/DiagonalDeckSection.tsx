import React, { useRef, useState } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'motion/react';
import { milestones } from '../../data/milestones';

interface DiagonalDeckSectionProps {
  reducedMotion?: boolean;
}

const deckItems = [
  {
    num: '01',
    title: '1ST PLACE — IEEE EIG PITCH (2026)',
    sub: 'VoltVision AI & IoT Energy Architecture',
  },
  {
    num: '02',
    title: 'B.SC. ARTIFICIAL INTELLIGENCE',
    sub: 'SAII, Symbiosis International University, Pune',
  },
  {
    num: '03',
    title: 'HEAD OF STUDENT COUNCIL',
    sub: 'Led 40–50 student representatives (2024–2025)',
  },
  {
    num: '04',
    title: 'ATL ROBOTICS INSTRUCTOR',
    sub: 'Mentored Arduino, 3D printing & soldering (2023–2025)',
  },
  {
    num: '05',
    title: 'KVS NATIONAL EXHIBITION (2024)',
    sub: milestones[3]?.title || 'Selected to represent region at RSBVP',
  },
  {
    num: '06',
    title: '2ND PLACE — KVS REGIONAL (2023)',
    sub: 'Smart Plant Monitoring & Irrigation System',
  },
  {
    num: '07',
    title: 'CARBON EMISSIONS TRACKER',
    sub: 'State-wise CEA grid coefficient modeling (RSBVP)',
  },
];

export const DiagonalDeckSection: React.FC<DiagonalDeckSectionProps> = ({
  reducedMotion = false,
}) => {
  const deckRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setProgress(latest);
  });

  // Number of visible cards grows smoothly from 1 to 7 across scroll progress
  const activeCount = reducedMotion
    ? deckItems.length
    : Math.min(deckItems.length, Math.max(1, Math.floor(progress * deckItems.length) + 1));

  return (
    <section
      id="proof"
      className="relative z-10 text-[#0B0B0B]"
      aria-label="The Proof and Verified Milestones"
    >
      {/* Top Gradient Bridge: solid Soft Cream fading to transparent so 3D particles peek behind */}
      <div className="bg-gradient-to-b from-[#F8F1E7] via-[#F8F1E7]/95 to-transparent pt-20 pb-28 lg:pb-52 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 lg:col-start-3 space-y-6">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-2xl sm:text-4xl lg:text-[42px] font-light leading-[1.2] tracking-tight text-[#0B0B0B]"
            >
              Every system is tested against real physical constraints—from Atal Tinkering Lab robotics benches and KVS National Science Exhibitions to winning 1st Place at IEEE Maharashtra Section EIG 2026.
            </motion.p>
            <p className="text-sm sm:text-base text-[#0B0B0B]/65 font-mono">
              Currently pursuing B.Sc. Artificial Intelligence at Symbiosis Centre for Applied AI (SAII), Pune.
            </p>
          </div>
        </div>
      </div>

      {/* Desktop Sticky Diagonal Frosted-Glass Card Deck */}
      <div ref={deckRef} className="hidden lg:block relative h-[520vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden pt-[72px] pb-8 px-8">
          {/* Top-right Extended Heading */}
          <div className="absolute top-[84px] right-8 text-right z-20 pointer-events-none">
            <p className="font-extended font-extrabold text-3xl xl:text-[44px] leading-[0.95] text-[#0B0B0B]">
              CREDENTIALS
              <br />
              <span className="text-[#5B0F18]">&amp; AWARDS</span>
            </p>
          </div>

          {/* Diagonal Cascade Container */}
          <div className="relative w-full h-full">
            {deckItems.map((card, i) => {
              const visible = i < activeCount;
              const ratio = i / (deckItems.length - 1);
              const topCalc = `calc((100vh - 360px - 96px) * ${ratio})`;
              const leftCalc = `calc((100vw - 380px - 80px) * ${ratio})`;

              return (
                <motion.div
                  key={card.num}
                  initial={false}
                  animate={{
                    opacity: visible ? 1 : 0,
                    y: visible ? 0 : 36,
                    scale: visible ? 1 : 0.94,
                  }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    top: topCalc,
                    left: leftCalc,
                    pointerEvents: visible ? 'auto' : 'none',
                  }}
                  className="absolute w-[340px] xl:w-[370px] aspect-square bg-[#F8F1E7]/96 backdrop-blur-[4px] border border-[#0B0B0B]/85 p-6 flex flex-col justify-between shadow-lg hover:z-30 focus:z-30 transition-shadow"
                >
                  <div className="font-anton text-[72px] xl:text-[88px] leading-[0.82] text-[#5B0F18]">
                    {card.num}
                  </div>
                  <div>
                    <div className="font-extended font-extrabold text-base xl:text-lg leading-tight text-[#0B0B0B] mb-2">
                      {card.title}
                    </div>
                    <div className="font-mono text-[11px] text-[#0B0B0B]/70 leading-snug">
                      {card.sub}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Stacked Cards Fallback */}
      <div className="lg:hidden px-4 sm:px-8 pb-20 space-y-4">
        <div className="mb-6">
          <p className="font-extended font-extrabold text-2xl leading-[0.95] text-[#0B0B0B]">
            CREDENTIALS <span className="text-[#5B0F18]">&amp; AWARDS</span>
          </p>
        </div>
        {deckItems.map((card) => (
          <div
            key={card.num}
            className="bg-[#F8F1E7]/85 backdrop-blur-md border border-[#0B0B0B]/80 p-5 flex flex-col justify-between gap-6"
          >
            <div className="font-anton text-5xl leading-none text-[#5B0F18]">{card.num}</div>
            <div>
              <div className="font-extended font-extrabold text-base text-[#0B0B0B] mb-1">
                {card.title}
              </div>
              <div className="font-mono text-xs text-[#0B0B0B]/70">{card.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
