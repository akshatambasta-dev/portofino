import React, { useEffect, useRef } from 'react';
import {
  buildGlassSculptureFragmentShader,
  createWebGL2Quad,
  FULLSCREEN_VERTEX_SHADER,
  type WebGL2QuadContext,
} from './glassShader';
import { scrollStore } from '../../lib/scrollStore';

interface GlassSphereCanvasProps {
  active: boolean;
  isChannel?: boolean;
  preload?: boolean;
  reducedMotion?: boolean;
}

const CONVERGENCE_GLASS_FRAGMENT_SHADER = buildGlassSculptureFragmentShader({
  transparentSky: true,
});

/**
 * Raymarched WebGL2 Glass Sculpture that materializes out of converging liquid
 * particles at the end of Credentials and continues morphing cleanly through
 * Liquid Droplets -> Ribbon Knot -> Gyroid Lattice with loader-identical lighting.
 */
export const GlassSphereCanvas: React.FC<GlassSphereCanvasProps> = ({
  active,
  isChannel = false,
  preload = false,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<WebGL2QuadContext | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const morphClockRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const isChannelRef = useRef(isChannel);
  useEffect(() => {
    isChannelRef.current = isChannel;
  }, [isChannel]);

  const shouldInit = active || preload;

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  useEffect(() => {
    if (!shouldInit || ctxRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = createWebGL2Quad(
      canvas,
      FULLSCREEN_VERTEX_SHADER,
      CONVERGENCE_GLASS_FRAGMENT_SHADER,
      true,
      true
    );
    ctxRef.current = ctx;
    if (!ctx) return;

    // Actively poll background shader completion while preloading so GPU pipeline is 100% hot before scroll arrives
    let warmTimer = 0;
    const pollCompile = () => {
      if (ctxRef.current !== ctx) return;
      if (ctx.isReady()) {
        const uniforms = ctx.getUniforms();
        if (uniforms && canvas) {
          const { gl, program, vao } = ctx;
          if (canvas.width < 1) {
            canvas.width = 4;
            canvas.height = 4;
          }
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.useProgram(program);
          gl.uniform2f(uniforms.res, canvas.width, canvas.height);
          gl.uniform1f(uniforms.time, 0);
          gl.uniform1f(uniforms.morph, 2.0);
          gl.uniform1f(uniforms.yaw, 0.45);
          gl.uniform1f(uniforms.pitch, 0.28);
          gl.uniform1f(uniforms.radius, 3.55);
          gl.uniform1f(uniforms.lightAz, 0.65);
          gl.uniform1f(uniforms.lightEl, 0.58);
          gl.uniform1f(uniforms.strip, 0.8);
          if (uniforms.formation) gl.uniform1f(uniforms.formation, 0);
          if (uniforms.opacity) gl.uniform1f(uniforms.opacity, 0);
          gl.bindVertexArray(vao);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        return;
      }
      warmTimer = window.setTimeout(pollCompile, 120);
    };
    warmTimer = window.setTimeout(pollCompile, 50);

    return () => {
      window.clearTimeout(warmTimer);
    };
  }, [shouldInit]);

  useEffect(() => {
    return () => {
      ctxRef.current?.dispose();
      ctxRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!active) {
      const ctx = ctxRef.current;
      const canvas = canvasRef.current;
      if (ctx && canvas && ctx.isReady()) {
        ctx.gl.clearColor(0, 0, 0, 0);
        ctx.gl.clear(ctx.gl.COLOR_BUFFER_BIT);
      }
      lastFrameRef.current = null;
      return;
    }

    let cancelled = false;
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const ctx = ctxRef.current;
      const canvas = canvasRef.current;
      const dt = lastFrameRef.current === null ? 0.016 : Math.min((now - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = now;

      if (ctx && canvas && ctx.isReady()) {
        const uniforms = ctx.getUniforms();
        if (uniforms) {
          const { gl, program, vao } = ctx;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const renderScale = 0.65;
          const w = Math.max(1, Math.floor(canvas.clientWidth * dpr * renderScale));
          const h = Math.max(1, Math.floor(canvas.clientHeight * dpr * renderScale));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }

          const p = pointerRef.current;
          p.sx += (p.x - p.sx) * 0.08;
          p.sy += (p.y - p.sy) * 0.08;

          const conv = Math.max(scrollStore.convergence, isChannelRef.current ? 1 : 0);
          const formation = reducedMotion
            ? isChannelRef.current || conv > 0.2 ? 1 : 0
            : Math.min(1, Math.max(0, (conv - 0.16) / 0.72));
          const opacity = reducedMotion
            ? isChannelRef.current || conv > 0.2 ? 1 : 0
            : Math.min(1, Math.max(0, (conv - 0.12) / 0.56));

          if (formation > 0.75 && !reducedMotion) {
            morphClockRef.current += dt * 0.18;
          }

          const sec = (now - startTime) / 1000;
          // Enter at 2.0 (Liquid Droplets), then morph continuously 2.0->3.0->0->1->2 (Droplets->Knot->Gyroid->Droplets)
          const morphVal = reducedMotion ? 1.0 : (2.0 + morphClockRef.current) % 3.0;
          const yaw = 0.45 + (reducedMotion ? 0 : sec * 0.28) + p.sx * 0.45;
          const pitch = 0.28 + p.sy * 0.22;
          const radius = window.innerWidth < 768 ? 4.35 : 3.55;

          gl.viewport(0, 0, w, h);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(program);
          gl.uniform2f(uniforms.res, w, h);
          gl.uniform1f(uniforms.time, reducedMotion ? 0.5 : sec);
          gl.uniform1f(uniforms.morph, morphVal);
          gl.uniform1f(uniforms.yaw, yaw);
          gl.uniform1f(uniforms.pitch, pitch);
          gl.uniform1f(uniforms.radius, radius);
          gl.uniform1f(uniforms.lightAz, 0.65 + p.sx * 0.6);
          gl.uniform1f(uniforms.lightEl, 0.58 - p.sy * 0.3);
          gl.uniform1f(uniforms.strip, 0.8 + (reducedMotion ? 0 : sec * 0.32));
          if (uniforms.formation) gl.uniform1f(uniforms.formation, formation);
          if (uniforms.opacity) gl.uniform1f(uniforms.opacity, opacity);

          gl.bindVertexArray(vao);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [active, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 w-full h-full transition-opacity duration-500 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    />
  );
};
