import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Eye } from 'lucide-react';
import { EXPLORE_SAMPLES, type ExploreCategory, type ExploreSample } from '../../data/exploreSamples';
import { FloorGridStage } from './FloorGridStage';
import { LivePreviewModal } from './LivePreviewModal';

interface ExplorePageProps {
  onBackToPortfolio: () => void;
  reducedMotion?: boolean;
}

const FILTERS: ExploreCategory[] = [
  'All',
  'Restaurant',
  'Cafe',
  'Retail',
  'Editorial',
  'Fitness',
  'Trades',
];

// Sparse asymmetric 8-column floor placement (Demo 11 index11.html cadence, 3-col span for crisp live previews)
const FLOOR_SLOT_CLASSES: string[] = [
  'lg:col-start-1 lg:col-span-3 lg:row-start-1',
  'lg:col-start-6 lg:col-span-3 lg:row-start-1',
  'lg:col-start-3 lg:col-span-3 lg:row-start-2',
  'lg:col-start-1 lg:col-span-3 lg:row-start-3',
  'lg:col-start-6 lg:col-span-3 lg:row-start-3',
  'lg:col-start-4 lg:col-span-3 lg:row-start-4',
  'lg:col-start-2 lg:col-span-3 lg:row-start-5',
  'lg:col-start-5 lg:col-span-3 lg:row-start-6',
];

const LiveViewportThumb: React.FC<{ sample: ExploreSample; initialVisible: boolean }> = ({
  sample,
  initialVisible,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.32);
  const [shouldMount, setShouldMount] = useState(initialVisible);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 440;
      setScale(Math.max(0.1, width / 1440));
    });
    ro.observe(el);

    let io: IntersectionObserver | null = null;
    if (!shouldMount && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldMount(true);
            io?.disconnect();
          }
        },
        { rootMargin: '280px 0px' }
      );
      io.observe(el);
    }

    return () => {
      ro.disconnect();
      io?.disconnect();
    };
  }, [shouldMount]);

  return (
    <div ref={hostRef} className="absolute inset-0 overflow-hidden pointer-events-none">
      {shouldMount && (
        <iframe
          src={sample.demoUrl}
          title={`${sample.title} live preview`}
          tabIndex={-1}
          aria-hidden="true"
          scrolling="no"
          onLoad={() => setLoaded(true)}
          style={{
            width: '1440px',
            height: '900px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 320ms ease',
          }}
          className="border-0 pointer-events-none select-none bg-[#0B0B0B]"
        />
      )}
    </div>
  );
};

export const ExplorePage: React.FC<ExplorePageProps> = ({
  onBackToPortfolio,
  reducedMotion = false,
}) => {
  const [activeFilter, setActiveFilter] = useState<ExploreCategory>('All');
  const [webglActive, setWebglActive] = useState<boolean>(false);
  const [previewSlug, setPreviewSlug] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

  const filtered = useMemo(
    () =>
      EXPLORE_SAMPLES.filter((item) => {
        if (activeFilter === 'All') return true;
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
      <header className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 pb-8">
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
            <span>{EXPLORE_SAMPLES.length} Live Websites · Interactive Previews</span>
          </div>
        </div>

        <div className="pt-8 pb-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <h1 className="font-anton text-[12vw] sm:text-[7vw] lg:text-[72px] leading-[0.9] text-[#F8F1E7]">
              EXPLORE{' '}
              <span className="inline-block bg-[#5B0F18] px-3 py-0.5 text-[#F8F1E7]">
                SAMPLE SITES
              </span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#F8F1E7]/70 max-w-xl">
              Live interactive websites across eight industries. Preview in-page or open any flagship build in full.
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

      {/* Sparse 8-Column Asymmetric Floor Grid (index11.html positioning) */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 pt-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-x-6 gap-y-12 lg:gap-x-[30px] lg:gap-y-16">
          {filtered.map((sample: ExploreSample, idx: number) => {
            const slotClass = FLOOR_SLOT_CLASSES[idx % FLOOR_SLOT_CLASSES.length];

            return (
            <article
              key={sample.slug}
              ref={registerCardRef(sample.slug)}
              className={`floor-grid-item group ${slotClass}`}
            >
              {/* 16:10 Live Viewport + WebGL Floor Plane */}
              <div
                className={`floor-grid-media relative w-full aspect-[16/10] overflow-hidden rounded-lg ${
                  webglActive ? '' : 'bg-[#121212] border border-[#F8F1E7]/12'
                }`}
              >
                <a
                  href={sample.demoUrl}
                  aria-label={`Open ${sample.title}`}
                  className="block w-full h-full relative"
                >
                  <img
                    src={sample.previewImage}
                    alt={sample.title}
                    loading="lazy"
                    className="floor-grid-fallback w-full h-full object-cover"
                  />

                  <div
                    className="floor-grid-live-stage absolute inset-0 transition-opacity duration-300"
                    style={{ opacity: reducedMotion || !webglActive ? 1 : 0 }}
                  >
                    <LiveViewportThumb sample={sample} initialVisible={idx < 2} />
                  </div>
                </a>
              </div>

              {/* Story Caption + Preview / Launch Controls */}
              <div className="floor-grid-caption pt-3.5 space-y-2 transition-opacity duration-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-extended font-bold text-base sm:text-lg text-[#F8F1E7] leading-tight">
                    {sample.title}
                  </h2>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewSlug(sample.slug)}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F8F1E7]/90 hover:text-[#0B0B0B] hover:bg-[#F8F1E7] border border-[#F8F1E7]/25 px-3 py-1.5 rounded transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <a
                      href={sample.demoUrl}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F8F1E7] bg-[#5B0F18] hover:bg-[#F8F1E7] hover:text-[#0B0B0B] px-3 py-1.5 rounded transition-colors"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-[#F8F1E7]/68 leading-snug">
                  {sample.description}
                </p>
              </div>
            </article>
            );
          })}
        </div>
      </div>

      {/* Closing Statement */}
      <footer className="relative z-10 min-h-[55svh] px-4 sm:px-8 flex flex-col items-center justify-center text-center border-t border-[#F8F1E7]/10">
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

      <LivePreviewModal
        samples={EXPLORE_SAMPLES}
        activeSlug={previewSlug}
        onSelectSlug={setPreviewSlug}
        onClose={() => setPreviewSlug(null)}
      />
    </section>
  );
};
