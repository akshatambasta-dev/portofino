import React, { useEffect, useRef, useState } from 'react';

interface GlassSculptureLoaderProps {
  onComplete: () => void;
  reducedMotion?: boolean;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// GLSL3 port of glass-sculpture/sculpture.wgsl + present.wgsl
// Adds continuous SDF morphing across Knot -> Gyroid -> Droplets driven by uMorph (0..3)
const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uMorph;       // 0.0 -> 1.0 (Knot->Gyroid), 1.0 -> 2.0 (Gyroid->Droplets), 2.0 -> 3.0 (Droplets->Knot)
uniform float uYaw;
uniform float uPitch;
uniform float uRadius;
uniform float uLightAzimuth;
uniform float uLightElevation;
uniform float uStripAngle;

const float FLOOR_HEIGHT = -1.05;
const float GLASS_IOR = 1.5;
const float HIT_EPSILON = 0.0008;

mat2 rotate2(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c);
}

float smoothUnion(float a, float b, float radius) {
  float blend = clamp(0.5 + 0.5 * (b - a) / radius, 0.0, 1.0);
  return mix(b, a, blend) - radius * blend * (1.0 - blend);
}

float torusDistance(vec3 p, vec2 radii) {
  return length(vec2(length(p.xz) - radii.x, p.y)) - radii.y;
}

float roundedBoxDistance(vec3 p, vec3 bounds, float radius) {
  vec3 delta = abs(p) - bounds;
  return length(max(delta, vec3(0.0))) + min(max(delta.x, max(delta.y, delta.z)), 0.0) - radius;
}

float sdfKnot(vec3 p) {
  float angle = atan(p.z, p.x);
  vec2 cs = rotate2(angle * 1.5 + uTime * 0.5) * vec2(length(p.xz) - 0.75, p.y);
  float ribbon = roundedBoxDistance(vec3(cs, 0.0), vec3(0.34, 0.12, 0.0), 0.08);
  float ring = torusDistance(p, vec2(1.05, 0.06));
  return smoothUnion(ribbon, ring, 0.15);
}

float sdfGyroid(vec3 p) {
  float freq = 5.0;
  float gyroid = (
    sin(p.x * freq) * cos(p.y * freq) +
    sin(p.y * freq) * cos(p.z * freq) +
    sin(p.z * freq) * cos(p.x * freq)
  ) / freq;
  return max(length(p) - 1.0, abs(gyroid) - 0.07);
}

float sdfDroplets(vec3 p) {
  float d = 100000.0;
  for (int i = 0; i < 6; i++) {
    float idx = float(i);
    vec3 center = vec3(
      sin(uTime * 0.7 + idx * 2.1),
      cos(uTime * 0.5 + idx * 1.3) * 0.6,
      sin(uTime * 0.6 + idx * 0.7 + 1.0)
    ) * 0.55;
    float radius = 0.42 + sin(idx * 3.0 + uTime) * 0.1;
    d = smoothUnion(d, length(p - center) - radius, 0.35);
  }
  return d;
}

// Smoothly blend between the 3 structures across 0-100% load progress
float sculptureDistance(vec3 worldPoint) {
  vec2 rotated = rotate2(uTime * 0.28) * worldPoint.xz;
  vec3 p = vec3(rotated.x, worldPoint.y, rotated.y);

  // Bounding sphere fast-skip when far away
  float bound = length(p) - 1.38;
  if (bound > 0.35) {
    return bound;
  }

  float m = mod(uMorph, 3.0);
  if (m < 1.0) {
    float t = smoothstep(0.15, 0.85, m);
    return mix(sdfKnot(p), sdfGyroid(p), t);
  } else if (m < 2.0) {
    float t = smoothstep(0.15, 0.85, m - 1.0);
    return mix(sdfGyroid(p), sdfDroplets(p), t);
  } else {
    float t = smoothstep(0.15, 0.85, m - 2.0);
    return mix(sdfDroplets(p), sdfKnot(p), t);
  }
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
  for (int i = 0; i < 128; i++) {
    if (i >= stepLimit) break;
    float d = sculptureDistance(origin + dir * travel) * distSign;
    if (d < HIT_EPSILON) return travel;
    travel += d * 0.72;
    if (travel > limit) break;
  }
  return -1.0;
}

float fresnelSchlick(float cosine) {
  return 0.04 + 0.96 * pow(clamp(1.0 - cosine, 0.0, 1.0), 5.0);
}

float softbox(vec3 dir, vec3 lightDir, float hardness, float power) {
  return pow(clamp(dot(dir, lightDir), 0.0, 1.0), hardness) * power;
}

vec3 lightDirFromAngles(float az, float el) {
  float r = cos(el);
  return normalize(vec3(sin(az) * r, sin(el), cos(az) * r));
}

// Studio lighting rig tuned to Deep Black (#0B0B0B), Burgundy Wine (#5B0F18), and Soft Cream (#F8F1E7)
vec3 studioRadiance(vec3 dir) {
  vec3 bgTop = vec3(0.14, 0.03, 0.05);     // Deep Burgundy-tinted dark studio zenith
  vec3 bgBottom = vec3(0.025, 0.018, 0.02); // Deep Black horizon
  vec3 keyColor = vec3(1.0, 0.94, 0.88);    // Soft Cream key light
  vec3 rimColor = vec3(0.75, 0.16, 0.24);   // Luminous Burgundy Wine rim light
  float keyPower = 13.0;
  float rimPower = 9.0;

  vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
  vec3 rimDir = lightDirFromAngles(uYaw + uLightAzimuth + 2.67, 0.35);

  float skyMix = pow(clamp(dir.y * 0.5 + 0.5, 0.0, 1.0), 1.5);
  vec3 color = mix(bgBottom, bgTop, skyMix);
  color += keyColor * softbox(dir, keyDir, 24.0, keyPower);
  color += rimColor * softbox(dir, rimDir, 36.0, rimPower);
  color += vec3(0.32, 0.28, 0.26) * softbox(dir, vec3(0.0, 1.0, 0.0), 6.0, 0.65);

  // Rotating studio light strip for crisp glass edge reflections
  vec2 stripAxis = vec2(cos(uStripAngle), sin(uStripAngle));
  float stripHoriz = abs(dot(dir.xz, stripAxis));
  float strip = smoothstep(0.985, 1.0, stripHoriz) * smoothstep(0.35, 0.0, abs(dir.y - 0.1));
  color += mix(vec3(0.98, 0.94, 0.90), rimColor, 0.25) * strip * 3.4;
  return color;
}

vec3 shadeFloor(vec3 p, vec3 incoming) {
  float radius = length(p.xz);
  vec3 bgBottom = vec3(0.025, 0.018, 0.02);
  vec3 keyColor = vec3(1.0, 0.94, 0.88);
  vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);

  vec3 color = bgBottom * 1.65 * (1.0 + 0.28 * smoothstep(3.5, 0.0, radius));
  color += studioRadiance(reflect(incoming, vec3(0.0, 1.0, 0.0))) * fresnelSchlick(-incoming.y) * 0.5;
  color *= 1.0 - 0.45 * smoothstep(1.5, 0.3, radius);

  vec2 causticPos = p.xz + keyDir.xz * 0.55;
  float caustic = pow(smoothstep(0.95, 0.0, length(causticPos)), 3.0);
  float pulse = 0.65 + 0.35 * sin(uTime * 1.4);
  color += mix(keyColor, vec3(0.85, 0.2, 0.28), 0.35) * caustic * pulse * 0.48;
  return color;
}

vec3 traceGlass(vec3 origin, vec3 dir, float hitDist, float ior) {
  vec3 pos = origin + dir * hitDist;
  vec3 ray = refract(dir, sculptureNormal(pos), 1.0 / ior);
  vec3 radiance = vec3(0.0);
  float throughput = 1.0;
  float internalDist = 0.0;

  for (int bounce = 0; bounce < 3; bounce++) {
    vec3 start = pos + ray * 0.004;
    float exitDist = marchSurface(start, ray, -1.0, 5.5, 64);
    if (exitDist < 0.0) {
      radiance += studioRadiance(ray) * throughput;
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
    vec3 outside = studioRadiance(exitRay);
    if (exitRay.y < 0.0) {
      float floorDist = (FLOOR_HEIGHT - pos.y) / exitRay.y;
      vec3 floorPt = pos + exitRay * floorDist;
      outside = mix(shadeFloor(floorPt, exitRay), outside, smoothstep(2.5, 6.0, length(floorPt.xz)));
    }
    radiance += outside * (1.0 - refl) * throughput;
    throughput *= refl;
    ray = reflect(ray, inwardNormal);
    if (throughput < 0.05) break;
  }

  radiance += studioRadiance(ray) * throughput;
  // Subtle rose-burgundy crystal absorption tint
  vec3 tint = vec3(0.95, 0.62, 0.68);
  vec3 absorption = exp(-(vec3(1.0) - tint) * internalDist * 0.72);
  return radiance * absorption;
}

vec3 aces(vec3 c) {
  return (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 screen = (vUv - 0.5) * 2.0;
  screen = vec2(screen.x * aspect, screen.y);

  vec3 camPos = vec3(
    uRadius * sin(uYaw) * cos(uPitch),
    uRadius * sin(uPitch) + 0.1,
    uRadius * cos(uYaw) * cos(uPitch)
  );
  vec3 forward = normalize(vec3(0.0, -0.05, 0.0) - camPos);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 ray = normalize(screen.x * right + screen.y * up + 2.2 * forward);

  float hit = marchSurface(camPos, ray, 1.0, 10.0, 96);
  float floorHit = (ray.y < 0.0) ? (FLOOR_HEIGHT - camPos.y) / ray.y : -1.0;
  vec3 color;

  if (hit > 0.0 && (floorHit < 0.0 || hit < floorHit)) {
    vec3 pt = camPos + ray * hit;
    vec3 normal = sculptureNormal(pt);
    float reflWeight = fresnelSchlick(-dot(ray, normal));
    vec3 reflected = studioRadiance(reflect(ray, normal));

    // Chromatic dispersion across R/G/B refractive indices
    float spread = 0.009;
    vec3 refracted = vec3(
      traceGlass(camPos, ray, hit, GLASS_IOR - spread).r,
      traceGlass(camPos, ray, hit, GLASS_IOR).g,
      traceGlass(camPos, ray, hit, GLASS_IOR + spread).b
    );
    color = mix(refracted, reflected, reflWeight);

    vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
    vec3 rimDir = lightDirFromAngles(uYaw + uLightAzimuth + 2.67, 0.35);
    vec3 keyHalf = normalize(keyDir - ray);
    vec3 rimHalf = normalize(rimDir - ray);
    color += vec3(1.0, 0.94, 0.88) * pow(clamp(dot(normal, keyHalf), 0.0, 1.0), 360.0) * 5.2;
    color += vec3(0.85, 0.22, 0.30) * pow(clamp(dot(normal, rimHalf), 0.0, 1.0), 260.0) * 2.4;
  } else if (floorHit > 0.0) {
    vec3 floorPt = camPos + ray * floorHit;
    vec3 reflRay = reflect(ray, vec3(0.0, 1.0, 0.0));
    float reflHit = marchSurface(floorPt + vec3(0.0, 0.003, 0.0), reflRay, 1.0, 7.5, 56);
    vec3 floorCol = shadeFloor(floorPt, ray);
    if (reflHit > 0.0) {
      vec3 reflPt = floorPt + reflRay * reflHit;
      vec3 reflNorm = sculptureNormal(reflPt);
      float reflW = fresnelSchlick(-dot(reflRay, reflNorm));
      vec3 ghost = mix(
        studioRadiance(refract(reflRay, reflNorm, 1.0 / GLASS_IOR)) * 0.65,
        studioRadiance(reflect(reflRay, reflNorm)),
        reflW
      );
      floorCol = mix(floorCol, ghost, clamp(fresnelSchlick(-ray.y) * 1.5, 0.0, 0.85));
    }
    color = mix(floorCol, studioRadiance(ray), smoothstep(3.0, 8.0, length(floorPt.xz)));
  } else {
    color = studioRadiance(ray);
  }

  // ACES tone mapping + subtle vignette + film dither (present.wgsl)
  color = aces(color * 1.05);
  vec2 centered = vUv - 0.5;
  color *= 1.0 - dot(centered, centered) * 0.65;
  float noise = fract(sin(dot(vUv * 1000.0 + uTime, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  color += noise * 0.012;
  fragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 1.05)), 1.0);
}
`;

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
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let assetsReady = false;
    const minDuration = reducedMotion ? 900 : 3400;
    const startTime = performance.now();

    // Preload fonts and wait for window load in parallel with the 0->100% morph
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

    // Setup WebGL2 Glass Sculpture Raymarcher
    const canvas = canvasRef.current;
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let vbo: WebGLBuffer | null = null;

    if (canvas) {
      gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
      if (gl) {
        const compile = (type: number, src: string) => {
          const sh = gl!.createShader(type);
          if (!sh) return null;
          gl!.shaderSource(sh, src);
          gl!.compileShader(sh);
          if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
            console.warn('GlassSculpture shader error:', gl!.getShaderInfoLog(sh));
            gl!.deleteShader(sh);
            return null;
          }
          return sh;
        };

        const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        if (vs && fs) {
          program = gl.createProgram();
          if (program) {
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
              console.warn('GlassSculpture program error:', gl.getProgramInfoLog(program));
              gl.deleteProgram(program);
              program = null;
            }
          }
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        }

        if (program) {
          vao = gl.createVertexArray();
          vbo = gl.createBuffer();
          gl.bindVertexArray(vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );
          const loc = gl.getAttribLocation(program, 'aPos');
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
          gl.bindVertexArray(null);
        }
      }
    }

    // Pointer light/camera subtle tilt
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

      // Hold gently at 96% until fonts & document load complete, then finish to 100%
      const cappedFraction = assetsReady ? timeFraction : Math.min(timeFraction, 0.96);
      // Smooth ease-in-out curve across 0..100
      const eased = cappedFraction < 0.5
        ? 2 * cappedFraction * cappedFraction
        : 1 - Math.pow(-2 * cappedFraction + 2, 2) / 2;
      const pct = Math.min(100, Math.round(eased * 100));

      if (pct !== lastPct) {
        lastPct = pct;
        setProgress(pct);
      }

      if (gl && program && vao && canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderScale = 0.68; // Balanced real-time raymarch resolution
        const w = Math.max(1, Math.floor(canvas.clientWidth * dpr * renderScale));
        const h = Math.max(1, Math.floor(canvas.clientHeight * dpr * renderScale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        smoothX += (pointerX - smoothX) * 0.08;
        smoothY += (pointerY - smoothY) * 0.08;

        const sec = elapsed / 1000;
        const morphVal = eased * 2.0; // Smoothly morphs Knot (0.0) -> Gyroid (1.0) -> Droplets (2.0)
        const nextStage = morphVal < 0.5 ? 0 : morphVal < 1.5 ? 1 : 2;
        setStageIndex((prev) => (prev === nextStage ? prev : nextStage));
        const yaw = 0.45 + sec * 0.35 + smoothX * 0.45;
        const pitch = 0.28 + smoothY * 0.22;
        const radius = window.innerWidth < 768 ? 4.35 : 3.55;

        gl.viewport(0, 0, w, h);
        gl.useProgram(program);
        gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), w, h);
        gl.uniform1f(gl.getUniformLocation(program, 'uTime'), reducedMotion ? 0.5 : sec);
        gl.uniform1f(gl.getUniformLocation(program, 'uMorph'), reducedMotion ? 1.0 : morphVal);
        gl.uniform1f(gl.getUniformLocation(program, 'uYaw'), yaw);
        gl.uniform1f(gl.getUniformLocation(program, 'uPitch'), pitch);
        gl.uniform1f(gl.getUniformLocation(program, 'uRadius'), radius);
        gl.uniform1f(gl.getUniformLocation(program, 'uLightAzimuth'), 0.65 + smoothX * 0.6);
        gl.uniform1f(gl.getUniformLocation(program, 'uLightElevation'), 0.58 - smoothY * 0.3);
        gl.uniform1f(gl.getUniformLocation(program, 'uStripAngle'), 0.8 + sec * 0.32);

        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (pct >= 100 && assetsReady) {
        setExiting(true);
        setTimeout(() => {
          if (!cancelled) onComplete();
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
      if (gl) {
        if (vbo) gl.deleteBuffer(vbo);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [onComplete, reducedMotion]);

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
        {/* Top Row */}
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

        {/* Bottom Row: 0-100% Counter & Thin Progress Track */}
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
