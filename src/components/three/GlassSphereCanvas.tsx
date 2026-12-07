import React, { useEffect, useRef } from 'react';
import {
  createWebGL2Quad,
  FULLSCREEN_VERTEX_SHADER,
  GLASS_SDF_COMMON,
} from './glassShader';

interface GlassSphereCanvasProps {
  active: boolean;
  preload?: boolean;
  reducedMotion?: boolean;
}

const SPHERE_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uYaw;
uniform float uPitch;
uniform float uRadius;
uniform float uLightAzimuth;
uniform float uLightElevation;
uniform float uStripAngle;

${GLASS_SDF_COMMON}

float sculptureDistance(vec3 worldPoint) {
  vec2 rotated = rotate2(uTime * 0.22) * worldPoint.xz;
  vec3 p = vec3(rotated.x, worldPoint.y, rotated.y);
  float bound = length(p) - 1.15;
  if (bound > 0.3) return bound;
  return sdfGyroid(p);
}

vec3 sculptureNormal(vec3 p) {
  float eps = 0.0018;
  vec2 e = vec2(1.0, -1.0);
  return normalize(
    e.xyy * sculptureDistance(p + e.xyy * eps) +
    e.yyx * sculptureDistance(p + e.yyx * eps) +
    e.yxy * sculptureDistance(p + e.yxy * eps) +
    e.xxx * sculptureDistance(p + e.xxx * eps)
  );
}

float marchSurface(vec3 origin, vec3 dir, float distSign, float limit, int stepLimit) {
  float travel = 0.0;
  for (int i = 0; i < 120; i++) {
    if (i >= stepLimit) break;
    float d = sculptureDistance(origin + dir * travel) * distSign;
    if (d < HIT_EPSILON) return travel;
    travel += d * 0.72;
    if (travel > limit) break;
  }
  return -1.0;
}

// Studio environment tuned for Soft Cream (#F8F1E7) + Burgundy Wine (#5B0F18) + Deep Black (#0B0B0B)
vec3 studioRadiance(vec3 dir) {
  vec3 bgTop = vec3(0.97, 0.94, 0.90);
  vec3 bgBottom = vec3(0.45, 0.14, 0.19);
  vec3 keyColor = vec3(1.0, 0.98, 0.94);
  vec3 rimColor = vec3(0.36, 0.06, 0.09);

  vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
  vec3 rimDir = lightDirFromAngles(uYaw + uLightAzimuth + 2.67, 0.35);

  float skyMix = pow(clamp(dir.y * 0.5 + 0.5, 0.0, 1.0), 1.3);
  vec3 color = mix(bgBottom, bgTop, skyMix);
  color += keyColor * softbox(dir, keyDir, 24.0, 5.5);
  color += rimColor * softbox(dir, rimDir, 24.0, 4.0);

  // Dark studio flags give crisp architectural contrast lines inside refracted glass
  float darkBand = smoothstep(0.15, 0.45, abs(dir.y + 0.15));
  color *= mix(0.28, 1.0, darkBand);

  vec2 stripAxis = vec2(cos(uStripAngle), sin(uStripAngle));
  float stripHoriz = abs(dot(dir.xz, stripAxis));
  float strip = smoothstep(0.982, 1.0, stripHoriz) * smoothstep(0.35, 0.0, abs(dir.y - 0.1));
  color += keyColor * strip * 2.8;
  return color;
}

vec3 traceGlass(vec3 origin, vec3 dir, float hitDist, float ior, float spread) {
  vec3 pos = origin + dir * hitDist;
  vec3 entryN = sculptureNormal(pos);
  vec3 ray = refract(dir, entryN, 1.0 / ior);
  vec3 radiance = vec3(0.0);
  float throughput = 1.0;
  float internalDist = 0.0;

  for (int bounce = 0; bounce < 3; bounce++) {
    vec3 start = pos + ray * 0.004;
    float exitDist = marchSurface(start, ray, -1.0, 5.0, 44);
    if (exitDist < 0.0) {
      vec3 rDir = normalize(ray + entryN * spread);
      vec3 bDir = normalize(ray - entryN * spread);
      vec3 dispersed = vec3(
        studioRadiance(rDir).r,
        studioRadiance(ray).g,
        studioRadiance(bDir).b
      );
      radiance += dispersed * throughput;
      throughput = 0.0;
      break;
    }

    internalDist += exitDist;
    pos = start + ray * exitDist;
    vec3 inwardNormal = -sculptureNormal(pos);
    vec3 exitRay = refract(ray, inwardNormal, ior);
    if (dot(exitRay, exitRay) < 0.5) {
      ray = reflect(ray, inwardNormal);
      continue;
    }

    float refl = fresnelSchlick(dot(-ray, inwardNormal));
    vec3 exitR = normalize(exitRay + inwardNormal * spread);
    vec3 exitB = normalize(exitRay - inwardNormal * spread);
    vec3 outside = vec3(
      studioRadiance(exitR).r,
      studioRadiance(exitRay).g,
      studioRadiance(exitB).b
    );
    radiance += outside * (1.0 - refl) * throughput;
    throughput *= refl;
    ray = reflect(ray, inwardNormal);
    if (throughput < 0.05) break;
  }

  radiance += studioRadiance(ray) * throughput;
  vec3 tint = vec3(0.84, 0.32, 0.38);
  vec3 absorption = exp(-(vec3(1.0) - tint) * internalDist * 0.88);
  return radiance * absorption;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 screen = (vUv - 0.5) * 2.0;
  screen = vec2(screen.x * aspect, screen.y);

  vec3 camPos = vec3(
    uRadius * sin(uYaw) * cos(uPitch),
    uRadius * sin(uPitch) + 0.05,
    uRadius * cos(uYaw) * cos(uPitch)
  );
  vec3 forward = normalize(vec3(0.0, 0.0, 0.0) - camPos);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 ray = normalize(screen.x * right + screen.y * up + 2.2 * forward);

  float hit = marchSurface(camPos, ray, 1.0, 10.0, 72);
  if (hit > 0.0) {
    vec3 pt = camPos + ray * hit;
    vec3 normal = sculptureNormal(pt);
    float reflWeight = fresnelSchlick(-dot(ray, normal));
    vec3 reflected = studioRadiance(reflect(ray, normal));

    vec3 refracted = traceGlass(camPos, ray, hit, GLASS_IOR, 0.018);
    vec3 color = mix(refracted, reflected, reflWeight);

    vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
    vec3 rimDir = lightDirFromAngles(uYaw + uLightAzimuth + 2.67, 0.35);
    vec3 keyHalf = normalize(keyDir - ray);
    vec3 rimHalf = normalize(rimDir - ray);
    color += vec3(1.0, 0.96, 0.92) * pow(clamp(dot(normal, keyHalf), 0.0, 1.0), 320.0) * 3.8;
    color += vec3(0.45, 0.06, 0.11) * pow(clamp(dot(normal, rimHalf), 0.0, 1.0), 180.0) * 1.6;

    color = aces(color * 1.02);
    fragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 1.05)), 1.0);
    return;
  }

  // Subtle floor shadow & crimson caustic directly beneath the glass sphere
  if (ray.y < 0.0) {
    float floorHit = (FLOOR_HEIGHT - camPos.y) / ray.y;
    vec3 floorPt = camPos + ray * floorHit;
    float r = length(floorPt.xz);
    if (r < 2.2) {
      float shadow = smoothstep(1.3, 0.15, r) * 0.22;
      vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
      float caustic = pow(smoothstep(0.9, 0.0, length(floorPt.xz + keyDir.xz * 0.45)), 3.0) * 0.25;
      vec3 floorCol = mix(vec3(0.043, 0.043, 0.043), vec3(0.55, 0.10, 0.16), caustic * 2.5);
      fragColor = vec4(floorCol, clamp(shadow + caustic, 0.0, 0.4));
      return;
    }
  }

  fragColor = vec4(0.0, 0.0, 0.0, 0.0);
}
`;

export const GlassSphereCanvas: React.FC<GlassSphereCanvasProps> = ({
  active,
  preload = false,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<ReturnType<typeof createWebGL2Quad> | null>(null);
  const uniformsRef = useRef<{
    res: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
    yaw: WebGLUniformLocation | null;
    pitch: WebGLUniformLocation | null;
    radius: WebGLUniformLocation | null;
    lightAz: WebGLUniformLocation | null;
    lightEl: WebGLUniformLocation | null;
    strip: WebGLUniformLocation | null;
  } | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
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
      SPHERE_FRAGMENT_SHADER,
      true
    );
    ctxRef.current = ctx;
    if (ctx) {
      const { gl, program } = ctx;
      uniformsRef.current = {
        res: gl.getUniformLocation(program, 'uResolution'),
        time: gl.getUniformLocation(program, 'uTime'),
        yaw: gl.getUniformLocation(program, 'uYaw'),
        pitch: gl.getUniformLocation(program, 'uPitch'),
        radius: gl.getUniformLocation(program, 'uRadius'),
        lightAz: gl.getUniformLocation(program, 'uLightAzimuth'),
        lightEl: gl.getUniformLocation(program, 'uLightElevation'),
        strip: gl.getUniformLocation(program, 'uStripAngle'),
      };
    }
  }, [shouldInit]);

  useEffect(() => {
    return () => {
      ctxRef.current?.dispose();
      ctxRef.current = null;
      uniformsRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const ctx = ctxRef.current;
      const uniforms = uniformsRef.current;
      const canvas = canvasRef.current;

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

        const p = pointerRef.current;
        p.sx += (p.x - p.sx) * 0.08;
        p.sy += (p.y - p.sy) * 0.08;

        const sec = (now - startTime) / 1000;
        const yaw = 0.35 + (reducedMotion ? 0 : sec * 0.26) + p.sx * 0.45;
        const pitch = 0.24 + p.sy * 0.2;
        const radius = window.innerWidth < 768 ? 4.4 : 3.65;

        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.uniform2f(uniforms.res, w, h);
        gl.uniform1f(uniforms.time, reducedMotion ? 0.5 : sec);
        gl.uniform1f(uniforms.yaw, yaw);
        gl.uniform1f(uniforms.pitch, pitch);
        gl.uniform1f(uniforms.radius, radius);
        gl.uniform1f(uniforms.lightAz, 0.6 + p.sx * 0.6);
        gl.uniform1f(uniforms.lightEl, 0.58 - p.sy * 0.28);
        gl.uniform1f(uniforms.strip, 0.8 + sec * 0.25);

        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
      className={`pointer-events-none fixed inset-0 w-full h-full transition-opacity duration-700 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    />
  );
};
