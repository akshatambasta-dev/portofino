import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLenis } from 'lenis/react';

interface NavbarProps {
  force2D: boolean;
  onToggle2D: () => void;
  activeSection: string;
  isLightTheme: boolean;
  isExplorePage?: boolean;
  onNavigateExplore?: () => void;
  onNavigateHomeSection?: (id: string) => void;
}

const leftNav = [
  { id: 'thinking', label: 'APPROACH' },
  { id: 'systems', label: 'PROJECTS' },
  { id: 'experiments', label: 'WORK' },
];

const rightNav = [
  { id: 'proof', label: 'CREDENTIALS' },
  { id: 'channel', label: 'CONTACT' },
];

export const Navbar: React.FC<NavbarProps> = ({
  force2D,
  onToggle2D,
  activeSection,
  isLightTheme,
  isExplorePage = false,
  onNavigateExplore,
  onNavigateHomeSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lenis = useLenis();

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (isExplorePage && onNavigateHomeSection) {
      onNavigateHomeSection(id);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: 0, duration: 1.35 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pt-[env(safe-area-inset-top,0px)] h-[calc(56px+env(safe-area-inset-top,0px))]">
      {/* Gradient-masked backdrop blur layer (exact lenis.dev header technique) */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[56px] backdrop-blur-[10px] transition-colors duration-500"
        style={{
          maskImage: 'linear-gradient(to top, transparent, #000 55%)',
          WebkitMaskImage: 'linear-gradient(to top, transparent, #000 55%)',
          backgroundColor: isLightTheme
            ? 'rgba(248, 241, 231, 0.65)'
            : 'rgba(11, 11, 11, 0.55)',
        }}
      />

      <div
        className={`relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 h-full grid grid-cols-3 items-center font-mono text-[11px] font-medium tracking-[0.06em] transition-colors duration-500 ease-out-expo ${
          isLightTheme ? 'text-[#0B0B0B]' : 'text-[#F8F1E7]'
        }`}
      >
        {/* Left Navigation Group */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary sections">
          {leftNav.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={`uppercase transition-opacity hover:opacity-100 ${
                activeSection === item.id
                  ? isLightTheme
                    ? 'opacity-100 text-[#5B0F18] font-bold'
                    : 'opacity-100 text-[#F8F1E7] underline decoration-[#5B0F18] decoration-2 underline-offset-4'
                  : 'opacity-70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Mobile Left Label */}
        <div className="lg:hidden flex items-center">
          <button
            onClick={onToggle2D}
            className={`px-2 py-0.5 rounded border text-[10px] transition-colors ${
              isLightTheme
                ? 'border-[#0B0B0B]/25 text-[#0B0B0B]/80 hover:border-[#0B0B0B]'
                : 'border-[#F8F1E7]/25 text-[#F8F1E7]/80 hover:border-[#F8F1E7]'
            }`}
            aria-label="Toggle 2D or 3D Canvas"
          >
            {force2D ? '2D' : '3D'}
          </button>
        </div>

        {/* Center Monogram Square */}
        <div className="flex justify-center">
          <button
            onClick={() => scrollToSection('intro')}
            aria-label="Scroll to top"
            className="w-7 h-7 rounded-[6px] bg-[#5B0F18] text-[#F8F1E7] flex items-center justify-center font-anton text-sm tracking-tight hover:scale-105 transition-transform shadow-sm border border-[#F8F1E7]/15"
          >
            AA
          </button>
        </div>

        {/* Right Navigation Group */}
        <div className="hidden lg:flex items-center justify-end gap-7">
          {rightNav.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={`uppercase transition-opacity hover:opacity-100 ${
                !isExplorePage && activeSection === item.id
                  ? isLightTheme
                    ? 'opacity-100 text-[#5B0F18] font-bold'
                    : 'opacity-100 text-[#F8F1E7] underline decoration-[#5B0F18] decoration-2 underline-offset-4'
                  : 'opacity-70'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateExplore?.();
            }}
            className={`px-2.5 py-1 rounded border text-[10px] tracking-wider uppercase transition-colors ${
              isExplorePage
                ? 'bg-[#5B0F18] border-[#5B0F18] text-[#F8F1E7] font-bold'
                : isLightTheme
                  ? 'border-[#5B0F18]/40 text-[#5B0F18] hover:bg-[#5B0F18] hover:text-[#F8F1E7]'
                  : 'border-[#5B0F18] bg-[#5B0F18]/25 text-[#F8F1E7] hover:bg-[#5B0F18]'
            }`}
          >
            EXPLORE
          </button>
          <button
            onClick={onToggle2D}
            title={force2D ? 'Switch to 3D Canvas' : 'Switch to 2D Schematic'}
            className={`px-2 py-0.5 rounded border text-[10px] tracking-wider transition-colors ${
              isLightTheme
                ? 'border-[#0B0B0B]/25 text-[#0B0B0B]/75 hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
                : 'border-[#F8F1E7]/25 text-[#F8F1E7]/75 hover:border-[#F8F1E7] hover:text-[#F8F1E7]'
            }`}
          >
            {force2D ? '2D' : '3D'}
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex lg:hidden justify-end">
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded border border-current/25"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-b px-5 py-4 backdrop-blur-xl transition-colors ${
            isLightTheme
              ? 'bg-[#F8F1E7]/95 border-[#0B0B0B]/15 text-[#0B0B0B]'
              : 'bg-[#0B0B0B]/95 border-[#F8F1E7]/15 text-[#F8F1E7]'
          }`}
        >
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            {[...leftNav, ...rightNav].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`min-h-[44px] text-left px-3.5 py-2.5 rounded border transition-colors ${
                  !isExplorePage && activeSection === item.id
                    ? 'border-[#5B0F18] bg-[#5B0F18] text-[#F8F1E7]'
                    : 'border-current/15 opacity-85 hover:opacity-100'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateExplore?.();
              }}
              className={`col-span-2 min-h-[44px] text-left px-3.5 py-2.5 rounded border transition-colors ${
                isExplorePage
                  ? 'border-[#5B0F18] bg-[#5B0F18] text-[#F8F1E7]'
                  : 'border-[#5B0F18] bg-[#5B0F18]/20 text-current font-bold'
              }`}
            >
              EXPLORE SAMPLE SITES ↗
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
