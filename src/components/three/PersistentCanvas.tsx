import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MorphingParticles } from './MorphingParticles';
import { AtelierCelestialField } from './AtelierCelestialField';
import type { SceneState } from './MorphingParticles';
import { CanvasFallback } from './CanvasFallback';
import { GlassSphereCanvas } from './GlassSphereCanvas';
import { scrollStore } from '../../lib/scrollStore';

interface PersistentCanvasProps {
  sceneState: SceneState;
  reducedMotion?: boolean;
  force2D?: boolean;
  activeHubIndex?: number;
  isLightTheme?: boolean;
  convergenceActive?: boolean;
  deferSphereCompile?: boolean;
  paused?: boolean;
}

const CREAM_RGB: [number, number, number] = [248, 241, 231]; // #F8F1E7
const WINE_MID_RGB: [number, number, number] = [34, 8, 12];  // #22080C twilight wine undertone
const BLACK_RGB: [number, number, number] = [11, 11, 11];    // #0B0B0B

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function toCss(c: [number, number, number]): string {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function computeBackdropGradient(
  isLightTheme: boolean,
  convergence: number,
  isChannel: boolean
): string {
  const c = isChannel ? 1 : clamp01(convergence);
  if (c <= 0.002) {
    return isLightTheme ? '#F8F1E7' : '#0B0B0B';
  }
  if (c >= 0.998) {
    return '#0B0B0B';
  }

  // Smooth multi-stop spatial gradient: dark rises softly from bottom through deep twilight wine
  const tTop = smoothstep(0.18, 0.92, c);
  const tMidDark = smoothstep(0.06, 0.72, c);
  const tMidSettle = smoothstep(0.62, 0.95, c);
  const tBot = smoothstep(0.0, 0.58, c);

  const topCol = mixRgb(CREAM_RGB, BLACK_RGB, tTop);
  const midTarget = mixRgb(WINE_MID_RGB, BLACK_RGB, tMidSettle);
  const midCol = mixRgb(CREAM_RGB, midTarget, tMidDark);
  const botCol = mixRgb(CREAM_RGB, BLACK_RGB, tBot);

  return `linear-gradient(180deg, ${toCss(topCol)} 0%, ${toCss(midCol)} 52%, ${toCss(botCol)} 100%)`;
}

const BackdropGradientSync: React.FC<{
  backdropRef: React.RefObject<HTMLDivElement | null>;
  glowRef: React.RefObject<HTMLDivElement | null>;
  isLightTheme: boolean;
  isChannel: boolean;
}> = ({ backdropRef, glowRef, isLightTheme, isChannel }) => {
  const smoothConvRef = useRef(0);

  useFrame((_, delta) => {
    const target = isChannel ? 1 : scrollStore.convergence;
    const rate = Math.min(Math.max(delta, 0) * 10, 1);
    smoothConvRef.current += (target - smoothConvRef.current) * rate;
    if (smoothConvRef.current < 0.002 && target === 0) smoothConvRef.current = 0;
    if (smoothConvRef.current > 0.998 && target === 1) smoothConvRef.current = 1;

    const bg = computeBackdropGradient(isLightTheme, smoothConvRef.current, isChannel);
    if (backdropRef.current && backdropRef.current.style.background !== bg) {
      backdropRef.current.style.background = bg;
    }

    if (glowRef.current) {
      const darkFactor = isChannel
        ? 1
        : smoothConvRef.current > 0.002
          ? smoothConvRef.current
          : isLightTheme
            ? 0
            : 1;
      const glowAlpha = 0.22 + 0.28 * darkFactor;
      glowRef.current.style.background = `radial-gradient(ellipse at center, rgba(91,15,24,${glowAlpha.toFixed(3)}), rgba(91,15,24,0) 70%)`;
    }
  });

  return null;
};

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('Persistent WebGL Context unavailable, using 2D fallback:', error);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const PersistentCanvas: React.FC<PersistentCanvasProps> = ({
  sceneState,
  reducedMotion = false,
  force2D = false,
  activeHubIndex = 0,
  isLightTheme = false,
  convergenceActive = false,
  deferSphereCompile = false,
  paused = false,
}) => {
  const [webGLSupported, setWebGLSupported] = useState(true);
  const backdropRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const isChannel = sceneState === 'channel';

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebGLSupported(false);
    } catch {
      setWebGLSupported(false);
    }
  }, []);

  // Keep 2D fallback backdrop synced smoothly with scroll convergence too
  useEffect(() => {
    const syncFallback = () => {
      if (backdropRef.current) {
        backdropRef.current.style.background = computeBackdropGradient(
          isLightTheme,
          scrollStore.convergence,
          isChannel
        );
      }
    };
    syncFallback();
    if (force2D || !webGLSupported) {
      window.addEventListener('scroll', syncFallback, { passive: true });
      return () => window.removeEventListener('scroll', syncFallback);
    }
  }, [force2D, webGLSupported, isLightTheme, isChannel]);

  if (force2D || !webGLSupported) {
    return (
      <div
        ref={backdropRef}
        className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center transition-colors duration-500"
        style={{ background: isLightTheme ? '#F8F1E7' : '#0B0B0B' }}
      >
        <div className="opacity-40">
          <CanvasFallback reason={!webGLSupported ? 'HARDWARE ACCELERATION OFF' : '2D MODE'} />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={backdropRef}
      style={{
        background: computeBackdropGradient(isLightTheme, scrollStore.convergence, isChannel),
      }}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Burgundy Wine bottom radial glow */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute left-1/2 bottom-0 w-[200vw] h-[75vh] -translate-x-1/2 translate-y-[28vh]"
        style={{
          background: isLightTheme
            ? 'radial-gradient(ellipse at center, rgba(91,15,24,0.22), rgba(91,15,24,0) 70%)'
            : 'radial-gradient(ellipse at center, rgba(91,15,24,0.48), rgba(91,15,24,0) 70%)',
        }}
      />
      <WebGLErrorBoundary fallback={<CanvasFallback reason="FALLBACK ACTIVE" />}>
        <Suspense fallback={null}>
          <Canvas
            frameloop={paused ? 'demand' : 'always'}
            camera={{ position: [0, 0, 5.8], fov: 45 }}
            dpr={
              typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
                ? [1, 1.35]
                : [1, 1.75]
            }
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="w-full h-full pointer-events-none"
          >
            <BackdropGradientSync
              backdropRef={backdropRef}
              glowRef={glowRef}
              isLightTheme={isLightTheme}
              isChannel={isChannel}
            />
            <ambientLight intensity={0.4} />
            <directionalLight position={[5, 8, 5]} intensity={1.1} color="#F8F1E7" />
            <pointLight position={[-6, -4, -4]} intensity={0.6} color="#5B0F18" />
            <AtelierCelestialField
              sceneState={sceneState}
              reducedMotion={reducedMotion}
            />
            <MorphingParticles
              sceneState={sceneState}
              reducedMotion={reducedMotion}
              activeHubIndex={activeHubIndex}
              isLightTheme={isLightTheme}
            />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
      {/* Morphing Glass Sculpture materializes out of converging liquid particles through #channel */}
      <GlassSphereCanvas
        active={isChannel || convergenceActive}
        isChannel={isChannel}
        preload={!deferSphereCompile}
        reducedMotion={reducedMotion}
      />
    </div>
  );
};
