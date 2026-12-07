import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { MorphingParticles } from './MorphingParticles';
import { AtelierCelestialField } from './AtelierCelestialField';
import type { SceneState } from './MorphingParticles';
import { CanvasFallback } from './CanvasFallback';
import { GlassSphereCanvas } from './GlassSphereCanvas';

interface PersistentCanvasProps {
  sceneState: SceneState;
  reducedMotion?: boolean;
  force2D?: boolean;
  activeHubIndex?: number;
  isLightTheme?: boolean;
  deferSphereCompile?: boolean;
}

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
    console.warn("Persistent WebGL Context unavailable, using 2D fallback:", error);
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
  deferSphereCompile = false,
}) => {
  const [webGLSupported, setWebGLSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebGLSupported(false);
    } catch {
      setWebGLSupported(false);
    }
  }, []);

  if (force2D || !webGLSupported) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center opacity-40">
        <CanvasFallback reason={!webGLSupported ? "HARDWARE ACCELERATION OFF" : "2D MODE"} />
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden transition-colors duration-700 ${
        isLightTheme ? 'bg-[#F8F1E7]' : 'bg-[#0B0B0B]'
      }`}
      aria-hidden="true"
    >
      {/* Burgundy Wine bottom radial glow */}
      <div
        className="pointer-events-none absolute left-1/2 bottom-0 w-[200vw] h-[75vh] -translate-x-1/2 translate-y-[28vh] transition-opacity duration-700"
        style={{
          background: isLightTheme
            ? 'radial-gradient(ellipse at center, rgba(91,15,24,0.22), rgba(91,15,24,0) 70%)'
            : 'radial-gradient(ellipse at center, rgba(91,15,24,0.48), rgba(91,15,24,0) 70%)',
        }}
      />
      <WebGLErrorBoundary fallback={<CanvasFallback reason="FALLBACK ACTIVE" />}>
        <Suspense fallback={null}>
          <Canvas
            camera={{ position: [0, 0, 5.8], fov: 45 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="w-full h-full pointer-events-none"
          >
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
      {/* Glass Gyroid Sphere replaces the particle planet at the end of the site (channel) */}
      <GlassSphereCanvas
        active={sceneState === 'channel'}
        preload={!deferSphereCompile && sceneState !== 'intro'}
        reducedMotion={reducedMotion}
      />
    </div>
  );
};
