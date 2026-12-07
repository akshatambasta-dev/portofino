import React, { useEffect, useRef, useState } from 'react';
import {
  buildGlassSculptureFragmentShader,
  createWebGL2Quad,
  FULLSCREEN_VERTEX_SHADER,
} from '../three/glassShader';

interface GlassSculptureLoaderProps {
  onComplete: () => void;
  reducedMotion?: boolean;
}

const DEFAULT_LOAD_MS = 10000;
const FRAGMENT_SHADER = buildGlassSculptureFragmentShader({ transparentSky: false });

const STRUCTURE_LABELS = [
  '01 / RIBBON KNOT',
  '02 / GYROID LATTICE',
  '03 / LIQUID DROPLETS',
] as const;

export const GlassSculptureLoader: React.FC<GlassSculptureLoaderProps> = ({
  onComplete,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let assetsReady = false;
    const minDuration = reducedMotion ? 1200 : DEFAULT_LOAD_MS;
    const startTime = performance.now();

    const fontPromise = document.fonts ? document.fonts.ready : Promise.resolve();
    const loadPromise = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', () => resolve(), { once: true });
      }
    });

    Promise.all([fontPromise, loadPromise]).then(() => {
      assetsReady = true;
    });

    const canvas = canvasRef.current;
    const ctx = canvas
      ? createWebGL2Quad(canvas, FULLSCREEN_VERTEX_SHADER, FRAGMENT_SHADER, false, false)
      : null;

    const uniforms = ctx ? ctx.getUniforms() : null;

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastPct = -1;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const timeFraction = Math.min(elapsed / minDuration, 1);

      const cappedFraction = assetsReady ? timeFraction : Math.min(timeFraction, 0.96);
      const eased = cappedFraction < 0.5
        ? 2 * cappedFraction * cappedFraction
        : 1 - Math.pow(-2 * cappedFraction + 2, 2) / 2;
      const pct = Math.min(100, Math.round(eased * 100));

      if (pct !== lastPct) {
        lastPct = pct;
        setProgress(pct);
      }

      if (ctx && uniforms && canvas) {
        const { gl, program, vao } = ctx;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderScale = 0.65;
        const w = Math.max(1, Math.floor(canvas.clientWidth * dpr * renderScale));
        const h = Math.max(1, Math.floor(canvas.clientHeight * dpr * renderScale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        smoothX += (pointerX - smoothX) * 0.08;
        smoothY += (pointerY - smoothY) * 0.08;

        const sec = elapsed / 1000;
        const morphVal = eased * 2.0;
        const nextStage = morphVal < 0.5 ? 0 : morphVal < 1.5 ? 1 : 2;
        setStageIndex((prev) => (prev === nextStage ? prev : nextStage));

        const yaw = 0.45 + sec * 0.32 + smoothX * 0.45;
        const pitch = 0.28 + smoothY * 0.22;
        const radius = window.innerWidth < 768 ? 4.35 : 3.55;

        gl.viewport(0, 0, w, h);
        gl.useProgram(program);
        gl.uniform2f(uniforms.res, w, h);
        gl.uniform1f(uniforms.time, reducedMotion ? 0.5 : sec);
        gl.uniform1f(uniforms.morph, reducedMotion ? 1.0 : morphVal);
        gl.uniform1f(uniforms.yaw, yaw);
        gl.uniform1f(uniforms.pitch, pitch);
        gl.uniform1f(uniforms.radius, radius);
        gl.uniform1f(uniforms.lightAz, 0.65 + smoothX * 0.6);
        gl.uniform1f(uniforms.lightEl, 0.58 - smoothY * 0.3);
        gl.uniform1f(uniforms.strip, 0.8 + sec * 0.32);

        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (pct >= 100 && assetsReady) {
        setExiting(true);
        setTimeout(() => {
          if (!cancelled) onCompleteRef.current();
        }, reducedMotion ? 150 : 850);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      ctx?.dispose();
    };
  }, [reducedMotion]);

  return (
    <div
      className={`fixed inset-0 z-[200] bg-[#0B0B0B] text-[#F8F1E7] overflow-hidden transition-transform duration-[850ms] ease-out-expo ${
        exiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio: ${progress}%`}
    >
      {/* Fullscreen Glass Sculpture WebGL2 Raymarched Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Minimal HUD Overlay */}
      <div className="pointer-events-none fixed inset-0 flex flex-col justify-between p-5 sm:p-8 max-w-[1440px] mx-auto">
        <div className="flex items-center justify-between font-mono text-[11px] tracking-wider uppercase text-[#F8F1E7]/75">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-[5px] bg-[#5B0F18] text-[#F8F1E7] flex items-center justify-center font-anton text-xs border border-[#F8F1E7]/15">
              AA
            </span>
            <span>AKSHAT AMBASTA</span>
          </div>
          <span className="px-2.5 py-1 rounded bg-[#0B0B0B]/60 border border-[#F8F1E7]/15 backdrop-blur-sm">
            {STRUCTURE_LABELS[stageIndex]}
          </span>
        </div>

        <div className="space-y-4">
          <div className="flex items-end justify-between gap-6">
            <div className="font-mono text-[11px] text-[#F8F1E7]/65 uppercase tracking-wider">
              {progress < 100 ? 'Loading resources & shaders' : 'Ready'}
            </div>
            <div className="font-anton text-[64px] sm:text-[96px] leading-[0.82] text-[#F8F1E7] tabular-nums">
              {String(progress).padStart(3, '0')}
              <span className="text-[#5B0F18] text-3xl sm:text-5xl ml-1">%</span>
            </div>
          </div>

          <div className="h-[3px] w-full bg-[#F8F1E7]/15 overflow-hidden">
            <div
              style={{ transform: `scaleX(${progress / 100})`, transformOrigin: 'left center' }}
              className="h-full w-full bg-[#5B0F18] transition-transform duration-75 will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
