import React, { useEffect, useRef, useState } from 'react';
import {
  buildGlassSculptureFragmentShader,
  createWebGL2Quad,
  FULLSCREEN_VERTEX_SHADER,
  getResponsiveGlassViewport,
} from '../three/glassShader';

interface GlassSculptureLoaderProps {
  onComplete: () => void;
  onShaderReady?: () => void;
  onWarmScene?: () => void;
  onExiting?: () => void;
  reducedMotion?: boolean;
}

const DEFAULT_LOAD_MS = 5600;
const FRAGMENT_SHADER = buildGlassSculptureFragmentShader({ transparentSky: false });

const STRUCTURE_LABELS = [
  '01 / RIBBON KNOT',
  '02 / GYROID LATTICE',
  '03 / LIQUID DROPLETS',
] as const;

export const GlassSculptureLoader: React.FC<GlassSculptureLoaderProps> = ({
  onComplete,
  onShaderReady,
  onWarmScene,
  onExiting,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pctTextRef = useRef<HTMLSpanElement>(null);
  const statusTextRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const onCompleteRef = useRef(onComplete);
  const onShaderReadyRef = useRef(onShaderReady);
  const onWarmSceneRef = useRef(onWarmScene);
  const onExitingRef = useRef(onExiting);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onShaderReadyRef.current = onShaderReady;
    onWarmSceneRef.current = onWarmScene;
    onExitingRef.current = onExiting;
  }, [onComplete, onShaderReady, onWarmScene, onExiting]);

  const [stageIndex, setStageIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let assetsReady = false;
    const minDuration = reducedMotion ? 900 : DEFAULT_LOAD_MS;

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
    // Compile asynchronously via KHR_parallel_shader_compile so main thread paints frame 1 immediately
    const ctx = canvas
      ? createWebGL2Quad(canvas, FULLSCREEN_VERTEX_SHADER, FRAGMENT_SHADER, false, true)
      : null;

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastPct = -1;
    let prevNow: number | null = null;
    let animElapsedMs = 0;
    let firstFrameDrawn = false;
    let warmedScene = false;
    let shaderCompiled = !ctx;

    const tick = (now: number) => {
      if (cancelled) return;

      // Hold the morph clock at 0% until async GPU shader compilation completes cleanly
      if (ctx && !shaderCompiled) {
        if (!ctx.isReady()) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        shaderCompiled = true;
      }

      if (!firstFrameDrawn) {
        firstFrameDrawn = true;
        prevNow = now;
        onShaderReadyRef.current?.();
      } else if (prevNow !== null) {
        // Clamp frame delta so heavy chunk parsing or driver warmup never skips sculpture stages
        const rawDt = Math.max(0, now - prevNow);
        prevNow = now;
        animElapsedMs += Math.min(rawDt, 34);
      }

      const timeFraction = Math.min(animElapsedMs / minDuration, 1);
      const cappedFraction = assetsReady ? timeFraction : Math.min(timeFraction, 0.96);
      const eased = cappedFraction < 0.5
        ? 2 * cappedFraction * cappedFraction
        : 1 - Math.pow(-2 * cappedFraction + 2, 2) / 2;
      const pct = Math.min(100, Math.round(eased * 100));

      if (pct !== lastPct) {
        lastPct = pct;
        if (pctTextRef.current) {
          pctTextRef.current.textContent = String(pct).padStart(3, '0');
        }
        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${pct / 100})`;
        }
        if (containerRef.current) {
          containerRef.current.setAttribute('aria-label', `Loading portfolio: ${pct}%`);
        }
        if (statusTextRef.current && pct >= 100) {
          statusTextRef.current.textContent = 'Ready';
        }
      }

      if (!warmedScene && pct >= 70) {
        warmedScene = true;
        onWarmSceneRef.current?.();
      }

      if (ctx && canvas) {
        const uniforms = ctx.getUniforms();
        if (uniforms) {
          const { gl, program, vao } = ctx;
          const { width: w, height: h, radius } = getResponsiveGlassViewport(canvas);
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }

          smoothX += (pointerX - smoothX) * 0.08;
          smoothY += (pointerY - smoothY) * 0.08;

          const sec = animElapsedMs / 1000;
          const morphVal = eased * 2.0;
          const nextStage = morphVal < 0.5 ? 0 : morphVal < 1.5 ? 1 : 2;
          setStageIndex((prev) => (prev === nextStage ? prev : nextStage));

          const yaw = 0.45 + sec * 0.42 + smoothX * 0.45;
          const pitch = 0.28 + smoothY * 0.22;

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
          gl.uniform1f(uniforms.strip, 0.8 + sec * 0.42);

          gl.bindVertexArray(vao);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      } else {
        const morphVal = eased * 2.0;
        const nextStage = morphVal < 0.5 ? 0 : morphVal < 1.5 ? 1 : 2;
        setStageIndex((prev) => (prev === nextStage ? prev : nextStage));
      }

      if (pct >= 100 && assetsReady) {
        onExitingRef.current?.();
        setExiting(true);
        window.setTimeout(() => {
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
      ref={containerRef}
      className={`fixed inset-0 z-[200] bg-[#0B0B0B] text-[#F8F1E7] overflow-hidden transition-transform duration-[850ms] ease-out-expo ${
        exiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio: 0%"
    >
      {/* Subtle immediate radial backdrop while GPU shader compiles asynchronously */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 60%, rgba(91,15,24,0.22), rgba(11,11,11,0) 65%)',
        }}
      />

      {/* Fullscreen Glass Sculpture WebGL2 Raymarched Canvas */}
      <canvas ref={canvasRef} className="relative z-10 block w-full h-full" />

      {/* Minimal HUD Overlay */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 max-w-[1440px] mx-auto pt-[max(1.25rem,env(safe-area-inset-top,1.25rem))] pb-[max(1.25rem,env(safe-area-inset-bottom,1.25rem))]">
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
            <div ref={statusTextRef} className="font-mono text-[11px] text-[#F8F1E7]/65 uppercase tracking-wider">
              Loading resources &amp; shaders
            </div>
            <div className="font-anton text-[64px] sm:text-[96px] leading-[0.82] text-[#F8F1E7] tabular-nums">
              <span ref={pctTextRef}>000</span>
              <span className="text-[#5B0F18] text-3xl sm:text-5xl ml-1">%</span>
            </div>
          </div>

          <div className="h-[3px] w-full bg-[#F8F1E7]/15 overflow-hidden">
            <div
              ref={barRef}
              style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
              className="h-full w-full bg-[#5B0F18] will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
