import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLenis } from 'lenis/react';

interface NavbarProps {
  force2D: boolean;
  onToggle2D: () => void;
  activeSection: string;
  isLightTheme: boolean;
}

const leftNav = [
  { id: 'thinking', label: 'THINKING' },
  { id: 'systems', label: 'SYSTEMS' },
  { id: 'experiments', label: 'EXPERIMENTS' },
];

const rightNav = [
  { id: 'proof', label: 'PROOF' },
  { id: 'channel', label: 'CHANNEL' },
];

export const Navbar: React.FC<NavbarProps> = ({
  force2D,
  onToggle2D,
  activeSection,
  isLightTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lenis = useLenis();

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: 0, duration: 1.35 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-[56px]">
      {/* Gradient-masked backdrop blur layer (exact lenis.dev header technique) */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[56px] backdrop-blur-[10px] transition-colors duration-500"
        style={{
          maskImage: 'linear-gradient(to top, transparent, #000 55%)',
          WebkitMaskImage: 'linear-gradient(to top, transparent, #000 55%)',
          backgroundColor: isLightTheme
            ? 'rgba(239, 239, 239, 0.55)'
            : 'rgba(0, 0, 0, 0.5)',
        }}
      />

      <div
        className={`relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 h-full grid grid-cols-3 items-center font-mono text-[11px] font-medium tracking-[0.06em] transition-colors duration-500 ease-out-expo ${
          isLightTheme ? 'text-[#0b0b0b]' : 'text-white'
        }`}
      >
        {/* Left Navigation Group */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary sections">
          {leftNav.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={`uppercase transition-opacity hover:opacity-100 ${
                activeSection === item.id ? 'opacity-100 text-[#ff98a2]' : 'opacity-80'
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
                ? 'border-black/25 text-black/80 hover:border-black'
                : 'border-white/25 text-white/80 hover:border-white'
            }`}
            aria-label="Toggle 2D or 3D Canvas"
          >
            {force2D ? '2D' : '3D'}
          </button>
        </div>

        {/* Center Monogram Square (matches Lenis centered pink L icon) */}
        <div className="flex justify-center">
          <button
            onClick={() => scrollToSection('intro')}
            aria-label="Scroll to top"
            className="w-7 h-7 rounded-[6px] bg-[#ff98a2] text-black flex items-center justify-center font-anton text-sm tracking-tight hover:scale-105 transition-transform shadow-sm"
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
                activeSection === item.id ? 'opacity-100 text-[#ff98a2]' : 'opacity-80'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={onToggle2D}
            title={force2D ? 'Switch to 3D Canvas' : 'Switch to 2D Schematic'}
            className={`px-2 py-0.5 rounded border text-[10px] tracking-wider transition-colors ${
              isLightTheme
                ? 'border-black/25 text-black/75 hover:border-black hover:text-black'
                : 'border-white/20 text-white/75 hover:border-white hover:text-white'
            }`}
          >
            {force2D ? '2D' : '3D'}
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex lg:hidden justify-end">
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-1.5 rounded border border-current/25"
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
              ? 'bg-[#efefef]/95 border-black/15 text-[#0b0b0b]'
              : 'bg-black/95 border-white/15 text-white'
          }`}
        >
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            {[...leftNav, ...rightNav].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`text-left px-3 py-2 rounded border transition-colors ${
                  activeSection === item.id
                    ? 'border-[#ff98a2] text-[#ff98a2]'
                    : 'border-current/15 opacity-80 hover:opacity-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
