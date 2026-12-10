import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { EXPLORE_SAMPLES, type ExploreCategory, type ExploreSample } from '../../data/exploreSamples';
import { FloorGridStage } from './FloorGridStage';

interface ExplorePageProps {
  onBackToPortfolio: () => void;
  reducedMotion?: boolean;
}

const FILTERS: ExploreCategory[] = ['All', 'Restaurant', 'Cafe', 'Retail', 'Upcoming'];

export const ExplorePage: React.FC<ExplorePageProps> = ({
  onBackToPortfolio,
  reducedMotion = false,
}) => {
  const [activeFilter, setActiveFilter] = useState<ExploreCategory>('All');
  const [webglActive, setWebglActive] = useState<boolean>(false);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

  const filtered = useMemo(
    () =>
      EXPLORE_SAMPLES.filter((item) => {
        if (activeFilter === 'All') return true;
        if (activeFilter === 'Upcoming') return item.status === 'planned';
        return item.industry === activeFilter;
      }),
    [activeFilter]
  );

  const registerCardRef = useCallback((slug: string) => {
    return (el: HTMLElement | null) => {
      if (el) {
        cardRefs.current.set(slug, el);
      } else {
        cardRefs.current.delete(slug);
      }
    };
  }, []);

  const liveCount = EXPLORE_SAMPLES.filter((s) => s.status === 'live').length;

  return (
    <section
      id="explore-showcase"
      aria-label="Explore Sample Websites"
      className={`relative min-h-screen bg-[#0B0B0B] text-[#F8F1E7] pt-[76px] overflow-x-clip ${
        webglActive ? 'floor-grid-webgl-active' : ''
      }`}
    >
      {/* Demo 11 Atmospheric Top Radial Glow */}
      <div className="floor-grid-glow" aria-hidden="true" />

      {/* Three.js Floor-to-Wall Scroll Canvas */}
      <FloorGridStage
        items={filtered}
        cardRefs={cardRefs}
        reducedMotion={reducedMotion}
        onWebglStateChange={setWebglActive}
      />

      {/* Editorial Frame Header & Filters */}
      <header className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F8F1E7]/12">
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#F8F1E7]/80 hover:text-[#F8F1E7] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#8058B0]" />
            <span>Back to Portfolio</span>
          </button>

          <div className="font-mono text-[11px] uppercase tracking-widest text-[#F8F1E7]/60 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5B0F18]" />
            <span>{liveCount} Live Demos · Scroll Floor</span>
          </div>
        </div>

        <div className="pt-8 pb-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <h1 className="font-anton text-[12vw] sm:text-[7.5vw] lg:text-[76px] leading-[0.9] text-[#F8F1E7]">
              EXPLORE{' '}
              <span className="inline-block bg-[#5B0F18] px-3 py-0.5 text-[#F8F1E7]">
                SAMPLE SITES
              </span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#F8F1E7]/70 max-w-xl">
              Scroll to lift live demos from the floor. Select any flagship site to explore it in full.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const active = activeFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider border transition-colors ${
                    active
                      ? 'bg-[#F8F1E7] border-[#F8F1E7] text-[#0B0B0B] font-bold'
                      : 'bg-[#0B0B0B]/70 border-[#F8F1E7]/20 text-[#F8F1E7]/70 hover:border-[#F8F1E7]/50 hover:text-[#F8F1E7]'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Ordered 2-Column Floor Grid */}
      <div className="relative z-10 max-w-[780px] mx-auto px-4 sm:px-8 pt-6 pb-20">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-10 sm:gap-y-16">
          {filtered.map((sample: ExploreSample) => {
            const isLive = sample.status === 'live' && Boolean(sample.demoUrl);

            const cardContent = (
              <>
                {/* Visual Plane Tracked by Three.js Floor Shader */}
                <div
                  className={`floor-grid-media relative w-full aspect-[4/5] overflow-hidden ${
                    webglActive ? '' : 'bg-[#121212] border border-[#F8F1E7]/10'
                  }`}
                >
                  {sample.previewImage ? (
                    <img
                      src={sample.previewImage}
                      alt={sample.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-4">
                      <div className="flex items-center gap-2">
                        {sample.palette.map((hex) => (
                          <span
                            key={hex}
                            className="w-5 h-5 rounded-full border border-[#F8F1E7]/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#F8F1E7]/45">
                        In Queue
                      </span>
                    </div>
                  )}
                </div>

                {/* Story Caption Revealed Smoothly as Plane Stands Upright */}
                <div className="floor-grid-caption pt-3 space-y-1.5 transition-opacity duration-200">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <h2 className="font-extended font-bold text-[13px] sm:text-base text-[#F8F1E7] leading-tight">
                      {sample.title}
                    </h2>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#F8F1E7] bg-[#5B0F18] px-2 py-0.5 rounded shrink-0">
                        <span>Live</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#F8F1E7]/45 border border-[#F8F1E7]/15 px-2 py-0.5 rounded shrink-0">
                        Queue
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#F8F1E7]/65 leading-snug">
                    {sample.description}
                  </p>
                </div>
              </>
            );

            return (
              <article
                key={sample.slug}
                ref={registerCardRef(sample.slug)}
                className="floor-grid-item"
              >
                {isLive ? (
                  <a
                    href={sample.demoUrl!}
                    className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F8F1E7] rounded-sm"
                  >
                    {cardContent}
                  </a>
                ) : (
                  <div className="block opacity-90">{cardContent}</div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Closing Statement (Demo 11 Full-Viewport Pacing) */}
      <footer className="relative z-10 min-h-[65svh] px-4 sm:px-8 flex flex-col items-center justify-center text-center border-t border-[#F8F1E7]/10">
        <p className="font-extended font-semibold text-2xl sm:text-4xl lg:text-5xl tracking-[-0.03em] leading-[1.08] max-w-[26ch] text-[#F8F1E7]">
          Every business earns its own craft, rhythm, and story.
        </p>
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B0F18] hover:bg-[#F8F1E7] hover:text-[#0B0B0B] text-[#F8F1E7] font-mono text-xs uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Portfolio</span>
        </button>
      </footer>
    </section>
  );
};
