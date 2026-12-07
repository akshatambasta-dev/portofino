import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'motion/react';

interface CustomCursorProps {
  reducedMotion: boolean;
  isLightTheme?: boolean;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({
  reducedMotion,
  isLightTheme = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Smooth springs for cursor trailing
  const cursorX = useSpring(-100, { stiffness: 450, damping: 35 });
  const cursorY = useSpring(-100, { stiffness: 450, damping: 35 });

  useEffect(() => {
    // Detect touch device
    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsTouchDevice(true);
      return;
    }

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    const handlePointerOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const isInteractive = target.closest('a, button, input, textarea, [role="button"], [role="tab"]');
      setHovered(!!isInteractive);
    };

    window.addEventListener('mousemove', moveCursor);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseover', handlePointerOver);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseover', handlePointerOver);
    };
  }, [cursorX, cursorY, visible]);

  if (reducedMotion || isTouchDevice || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {/* Outer Target Halo */}
      <motion.div
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors pointer-events-none"
        style={{
          x: cursorX,
          y: cursorY,
          width: hovered ? 38 : 22,
          height: hovered ? 38 : 22,
          backgroundColor: hovered ? 'rgba(91, 15, 24, 0.14)' : 'transparent',
          borderColor: hovered
            ? '#5B0F18'
            : isLightTheme
            ? 'rgba(11, 11, 11, 0.35)'
            : 'rgba(248, 241, 231, 0.38)',
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
      />

      {/* Center Precise Dot */}
      <motion.div
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        style={{
          x: cursorX,
          y: cursorY,
          width: hovered ? 5 : 4,
          height: hovered ? 5 : 4,
          backgroundColor: hovered ? '#5B0F18' : isLightTheme ? '#0B0B0B' : '#F8F1E7',
        }}
      />
    </div>
  );
};
