import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { projects } from '../../data/projects';
import type { ProjectCaseStudy } from '../../data/projects';
import { ArrowUpRight } from 'lucide-react';
import { useLenis } from 'lenis/react';

interface HorizontalShowcaseSectionProps {
  reducedMotion?: boolean;
  onOpenCaseStudy: (project: ProjectCaseStudy) => void;
}

const orderedIds = ['voltvision', 'file2base', 'smart-plant', 'doomsday', 'carbon-tracker'];

const PreviewVisual: React.FC<{ project: ProjectCaseStudy }> = ({ project }) => {
  switch (project.id) {
    case 'voltvision':
      return (
        <div className="w-full h-full bg-[#0B0B0B] pt-11 px-5 pb-5 flex flex-col justify-between font-mono text-[11px] border border-[#F8F1E7]/10 rounded-[8px]">
          <div className="flex items-center justify-between text-[#F8F1E7]/60">
            <span>PZEM-004T // UART 9600</span>
            <span className="px-2 py-0.5 rounded bg-[#5B0F18] text-[#F8F1E7] text-[9px] font-bold">LIVE TELEMETRY</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 my-2">
            <div className="p-2.5 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10">
              <div className="text-[9px] text-[#F8F1E7]/45">RMS VOLTAGE</div>
              <div className="text-lg font-bold text-[#F8F1E7]">231.4 V</div>
            </div>
            <div className="p-2.5 rounded bg-[#5B0F18]/25 border border-[#5B0F18]">
              <div className="text-[9px] text-[#F8F1E7]/60">ACTIVE POWER</div>
              <div className="text-lg font-bold text-[#F8F1E7]">1,115 W</div>
            </div>
          </div>
          <svg className="w-full h-12 text-[#F8F1E7]" viewBox="0 0 300 50" fill="none">
            <path
              d="M 0 25 Q 25 4, 50 25 T 100 25 T 150 25 T 200 25 T 250 25 T 300 25"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <line x1="0" y1="25" x2="300" y2="25" stroke="rgba(248,241,231,0.14)" strokeDasharray="3 3" />
          </svg>
        </div>
      );
    case 'file2base':
      return (
        <div className="w-full h-full bg-[#0B0B0B] pt-11 px-5 pb-5 flex flex-col justify-between font-mono text-[11px] border border-[#F8F1E7]/10 rounded-[8px]">
          <div className="flex items-center justify-between text-[#F8F1E7]/60">
            <span>CSV → SCHEMA ENGINE</span>
            <span className="px-2 py-0.5 rounded bg-[#5B0F18] text-[#F8F1E7] text-[9px] font-bold">SQLITE</span>
          </div>
          <div className="space-y-1.5 text-[10px]">
            <div className="px-2.5 py-1.5 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10 text-[#F8F1E7]/70 truncate">
              "PZEM-004T", "12", "₹1,250", "29-10-24"
            </div>
            <div className="text-center text-[#F8F1E7]/60 text-[10px]">↓ INFER &amp; NORMALIZE ↓</div>
            <div className="px-2.5 py-1.5 rounded bg-[#5B0F18]/35 border border-[#5B0F18] text-[#F8F1E7] flex justify-between">
              <span>tbl_inventory</span>
              <span>REAL · DATETIME · PK</span>
            </div>
          </div>
          <div className="text-[10px] text-[#F8F1E7]/45">PYTHON PARSER · RENDER STAGING</div>
        </div>
      );
    case 'smart-plant':
      return (
        <div className="w-full h-full bg-[#0B0B0B] pt-11 px-5 pb-5 flex flex-col justify-between font-mono text-[11px] border border-[#F8F1E7]/10 rounded-[8px]">
          <div className="flex items-center justify-between text-[#F8F1E7]/60">
            <span>ATMEGA328P // CLOSED LOOP</span>
            <span className="px-2 py-0.5 rounded bg-[#5B0F18] text-[#F8F1E7] text-[9px] font-bold">KVS NATIONAL</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-2.5 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10">
              <span className="text-[#F8F1E7]/60">SOIL MOISTURE</span>
              <span className="text-[#F8F1E7] font-bold">38% &lt; 45%</span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded bg-[#5B0F18]/35 border border-[#5B0F18]">
              <span className="text-[#F8F1E7]/85">5V RELAY PUMP</span>
              <span className="text-[#F8F1E7] font-bold">ENERGIZED</span>
            </div>
          </div>
          <div className="text-[10px] text-[#F8F1E7]/45">CAPACITIVE PROBE · DHT · 12V DC PUMP</div>
        </div>
      );
    case 'doomsday':
      return (
        <div className="w-full h-full bg-[#0B0B0B] pt-11 px-5 pb-5 flex flex-col justify-between font-mono text-[11px] border border-[#F8F1E7]/10 rounded-[8px]">
          <div className="flex items-center justify-between text-[#F8F1E7]/60">
            <span>FLASK LAN HUB</span>
            <span className="px-2 py-0.5 rounded bg-[#5B0F18] text-[#F8F1E7] text-[9px] font-bold">4 TERMINALS</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="p-2 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10">
              <div className="text-[#F8F1E7] font-bold">TERM-01</div>
              <div className="text-[#F8F1E7]/50">CIPHER: SOLVED</div>
            </div>
            <div className="p-2 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10">
              <div className="text-[#F8F1E7] font-bold">TERM-02</div>
              <div className="text-[#F8F1E7]/50">LOGIC: SOLVED</div>
            </div>
            <div className="p-2 rounded bg-[#5B0F18]/35 border border-[#5B0F18]">
              <div className="text-[#F8F1E7] font-bold">TERM-03</div>
              <div className="text-[#F8F1E7]">GRID: ACTIVE</div>
            </div>
            <div className="p-2 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10">
              <div className="text-[#F8F1E7] font-bold">TERM-04</div>
              <div className="text-[#F8F1E7]/50">CORE: LOCKED</div>
            </div>
          </div>
          <div className="text-[10px] text-[#F8F1E7]/45">OFFLINE IPV4 · SQLITE EVENT LOG</div>
        </div>
      );
    default:
      return (
        <div className="w-full h-full bg-[#0B0B0B] pt-11 px-5 pb-5 flex flex-col justify-between font-mono text-[11px] border border-[#F8F1E7]/10 rounded-[8px]">
          <div className="flex items-center justify-between text-[#F8F1E7]/60">
            <span>CEA EMISSION MATRIX</span>
            <span className="px-2 py-0.5 rounded bg-[#5B0F18] text-[#F8F1E7] text-[9px] font-bold">PYTHON MODEL</span>
          </div>
          <div className="space-y-2 text-[10px]">
            <div className="flex justify-between p-2.5 rounded bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/10">
              <span className="text-[#F8F1E7]/60">MAHARASHTRA GRID</span>
              <span className="text-[#F8F1E7] font-bold">0.82 kg CO2e/kWh</span>
            </div>
            <div className="flex justify-between p-2.5 rounded bg-[#5B0F18]/35 border border-[#5B0F18]">
              <span className="text-[#F8F1E7]/85">LPG FUEL FACTOR</span>
              <span className="text-[#F8F1E7] font-bold">2.98 kg CO2e/kg</span>
            </div>
          </div>
          <div className="text-[10px] text-[#F8F1E7]/45">REGIONAL STATE COEFFICIENTS · RSBVP</div>
        </div>
      );
  }
};

export const HorizontalShowcaseSection: React.FC<HorizontalShowcaseSectionProps> = ({
  reducedMotion = false,
  onOpenCaseStudy,
}) => {
  const trackContainerRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const orderedProjects = orderedIds
    .map((id) => projects.find((p) => p.id === id))
    .filter((p): p is ProjectCaseStudy => Boolean(p));

  const { scrollYProgress } = useScroll({
    target: trackContainerRef,
    offset: ['start start', 'end end'],
  });

  // Translates the horizontal showcase track from right-offset across all 5 cards + end CTA
  const x = useTransform(scrollYProgress, [0, 1], ['12vw', '-220vw']);

  const scrollToProof = () => {
    const el = document.getElementById('proof');
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { duration: 1.4 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="systems"
      className="relative z-10"
      aria-label="Systems and Experiments Horizontal Showcase"
    >
      <div id="experiments" className="sr-only" aria-hidden="true" />

      {/* Section 3 Intro Grid (matches lenis.dev "LENIS RUNS THE WEB") */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-20 pb-20 lg:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:col-start-2">
            {['SELECTED', 'PROJECTS &', 'SYSTEMS'].map((line, i) => (
              <div key={line} className="overflow-hidden">
                <motion.p
                  initial={reducedMotion ? false : { y: '100%' }}
                  whileInView={{ y: '0%' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 1.1,
                    delay: i * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-anton text-[54px] sm:text-[76px] lg:text-[92px] leading-[0.88] text-[#F8F1E7]"
                >
                  {line}
                </motion.p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 lg:col-start-7 lg:pt-48">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-base text-[#F8F1E7]/80 font-light leading-relaxed"
            >
              From edge power monitoring in <span className="text-[#F8F1E7] font-semibold underline decoration-[#5B0F18] decoration-2 underline-offset-4">VoltVision</span> and spreadsheet-to-SQL tooling in File2Base, to automated irrigation and local-network applications—select any project below to review its architecture, or view{' '}
              <button
                onClick={scrollToProof}
                className="text-[#F8F1E7] font-semibold underline decoration-[#5B0F18] decoration-2 underline-offset-4 hover:text-[#5B0F18]"
              >
                credentials &amp; awards
              </button>
              .
            </motion.p>
          </div>
        </div>
      </div>

      {/* Desktop Sticky Horizontal Showcase Track (exact lenis.dev horizontal scroll pattern) */}
      <div ref={trackContainerRef} className="hidden lg:block relative h-[420vh]">
        <div className="sticky top-0 h-screen flex items-center overflow-hidden pt-[56px]">
          <motion.div
            style={reducedMotion ? undefined : { x }}
            className="flex items-center gap-6 will-change-transform pl-[34vw]"
          >
            {orderedProjects.map((proj) => (
              <button
                key={proj.id}
                onClick={() => onOpenCaseStudy(proj)}
                className="group shrink-0 w-[460px] text-left focus:outline-none"
              >
                <div className="relative aspect-[4/3] w-full rounded-[10px] overflow-hidden border border-[#F8F1E7]/15 group-hover:border-[#5B0F18] transition-colors shadow-2xl bg-[#0B0B0B]">
                  <PreviewVisual project={proj} />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-[4px] bg-[#5B0F18] text-[#F8F1E7] font-mono text-[10px] font-bold uppercase tracking-wider border border-[#F8F1E7]/15">
                    {proj.statusType === 'award' ? 'FEATURED · AWARD' : proj.code}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-[#0B0B0B]/85 border border-[#F8F1E7]/20 text-[#F8F1E7] font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    <span>VIEW DETAILS</span>
                    <ArrowUpRight className="w-3 h-3 text-[#F8F1E7]" />
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-4">
                  <div>
                    <div className="text-base font-medium text-[#F8F1E7] group-hover:text-[#F8F1E7] transition-colors">
                      {proj.title}
                    </div>
                    <div className="text-xs text-[#F8F1E7]/55 font-mono">{proj.category}</div>
                  </div>
                  <span className="font-mono text-[11px] text-[#F8F1E7]/45">{proj.year}</span>
                </div>
              </button>
            ))}

            {/* Final CTA Slot at end of Horizontal Track */}
            <div className="shrink-0 w-[420px] pl-10 pr-24 space-y-5">
              <p className="font-extended font-bold text-2xl text-[#F8F1E7] leading-tight">
                Academic &amp; competition background
              </p>
              <button
                onClick={scrollToProof}
                className="lenis-pill-btn group flex items-center gap-3 bg-[#5B0F18] text-[#F8F1E7] hover:text-[#0B0B0B] rounded-[12px] p-1.5 pr-5 w-full border border-[#F8F1E7]/15 transition-colors"
              >
                <span className="w-9 h-9 rounded-[8px] bg-[#0B0B0B] text-[#F8F1E7] flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider flex-1 text-center">
                  VIEW CREDENTIALS
                </span>
              </button>
              <p className="text-xs text-[#F8F1E7]/55 font-mono">
                All 5 projects include architecture diagrams and technical breakdowns.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile Vertical Stack Fallback */}
      <div className="lg:hidden px-4 sm:px-8 pb-20 space-y-8">
        {orderedProjects.map((proj) => (
          <button
            key={proj.id}
            onClick={() => onOpenCaseStudy(proj)}
            className="block w-full text-left"
          >
            <div className="relative aspect-[4/3] w-full rounded-[10px] overflow-hidden border border-[#F8F1E7]/15">
              <PreviewVisual project={proj} />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-[4px] bg-[#5B0F18] text-[#F8F1E7] font-mono text-[10px] font-bold uppercase">
                {proj.code}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <div className="text-base font-medium text-[#F8F1E7]">{proj.title}</div>
              <div className="text-xs font-mono text-[#F8F1E7]/55">{proj.year}</div>
            </div>
            <div className="text-xs font-mono text-[#F8F1E7]/55">{proj.category}</div>
          </button>
        ))}
      </div>
    </section>
  );
};
