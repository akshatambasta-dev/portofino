import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Monitor, Smartphone, X } from 'lucide-react';
import type { ExploreSample } from '../../data/exploreSamples';

interface LivePreviewModalProps {
  samples: ExploreSample[];
  activeSlug: string | null;
  onSelectSlug: (slug: string) => void;
  onClose: () => void;
}

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({
  samples,
  activeSlug,
  onSelectSlug,
  onClose,
}) => {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!activeSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSlug, onClose]);

  if (!activeSlug) return null;

  const currentIdx = samples.findIndex((s) => s.slug === activeSlug);
  const sample = samples[currentIdx] ?? samples[0];
  if (!sample) return null;

  const prevSample = samples[(currentIdx - 1 + samples.length) % samples.length];
  const nextSample = samples[(currentIdx + 1) % samples.length];

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-sm flex flex-col p-2 sm:p-6 pt-[max(8px,env(safe-area-inset-top))] pb-[max(8px,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-preview-title"
      onClick={onClose}
    >
      <div
        className="w-full h-full max-w-[1480px] mx-auto bg-[#101012] border border-[#F8F1E7]/15 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Interactive Preview Toolbar */}
        <div className="px-4 sm:px-6 py-3 bg-[#0B0B0B] border-b border-[#F8F1E7]/12 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#5B0F18] text-[#F8F1E7]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F8F1E7]" />
              LIVE
            </span>
            <h2
              id="live-preview-title"
              className="font-extended font-bold text-sm sm:text-base text-[#F8F1E7] truncate"
            >
              {sample.title}
            </h2>
            <span className="hidden md:inline font-mono text-[11px] text-[#F8F1E7]/45">
              {sample.demoUrl}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop / Mobile Switcher */}
            <div className="inline-flex rounded-lg border border-[#F8F1E7]/15 bg-[#151518] p-0.5">
              <button
                type="button"
                aria-label="Desktop viewport"
                aria-pressed={viewportMode === 'desktop'}
                onClick={() => setViewportMode('desktop')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewportMode === 'desktop'
                    ? 'bg-[#F8F1E7] text-[#0B0B0B]'
                    : 'text-[#F8F1E7]/65 hover:text-[#F8F1E7]'
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Mobile viewport"
                aria-pressed={viewportMode === 'mobile'}
                onClick={() => setViewportMode('mobile')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewportMode === 'mobile'
                    ? 'bg-[#F8F1E7] text-[#0B0B0B]'
                    : 'text-[#F8F1E7]/65 hover:text-[#F8F1E7]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            {/* Prev / Next Sample Switcher */}
            <button
              type="button"
              aria-label="Previous site"
              onClick={() => onSelectSlug(prevSample.slug)}
              className="p-2 rounded-lg border border-[#F8F1E7]/15 text-[#F8F1E7]/75 hover:text-[#F8F1E7] hover:border-[#F8F1E7]/40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next site"
              onClick={() => onSelectSlug(nextSample.slug)}
              className="p-2 rounded-lg border border-[#F8F1E7]/15 text-[#F8F1E7]/75 hover:text-[#F8F1E7] hover:border-[#F8F1E7]/40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <a
              href={sample.demoUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5B0F18] hover:bg-[#F8F1E7] hover:text-[#0B0B0B] text-[#F8F1E7] font-mono text-[11px] uppercase tracking-wider transition-colors"
            >
              <span>Open Full</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              aria-label="Close live preview"
              onClick={onClose}
              className="p-2 rounded-lg border border-[#F8F1E7]/15 text-[#F8F1E7]/75 hover:text-[#F8F1E7] hover:border-[#F8F1E7]/40 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Iframe Canvas */}
        <div className="flex-1 bg-[#08080A] flex items-center justify-center overflow-hidden p-2 sm:p-4">
          <div
            className={`h-full bg-[#0B0B0B] border border-[#F8F1E7]/15 rounded-xl overflow-hidden transition-[width] duration-300 ${
              viewportMode === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
            }`}
          >
            <iframe
              key={`${sample.slug}-${viewportMode}`}
              src={sample.demoUrl}
              title={`Live interactive preview of ${sample.title}`}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
