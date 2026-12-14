// Shared WebGL2 raymarching utilities & SDF building blocks ported from glass-sculpture

export const FULLSCREEN_VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const GLASS_SDF_COMMON = /* glsl */ `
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

float sdfKnot(vec3 p, float time) {
  float angle = atan(p.z, p.x);
  vec2 cs = rotate2(angle * 1.5 + time * 0.5) * vec2(length(p.xz) - 0.75, p.y);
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

float sdfDroplets(vec3 p, float time) {
  float d = 100000.0;
  for (int i = 0; i < 5; i++) {
    float idx = float(i);
    vec3 center = vec3(
      sin(time * 0.7 + idx * 2.1),
      cos(time * 0.5 + idx * 1.3) * 0.6,
      sin(time * 0.6 + idx * 0.7 + 1.0)
    ) * 0.55;
    float radius = 0.43 + sin(idx * 3.0 + time) * 0.1;
    d = smoothUnion(d, length(p - center) - radius, 0.35);
  }
  return d;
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

vec3 aces(vec3 c) {
  return (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
}
`;

export interface GlassQuadUniforms {
  res: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  morph: WebGLUniformLocation | null;
  yaw: WebGLUniformLocation | null;
  pitch: WebGLUniformLocation | null;
  radius: WebGLUniformLocation | null;
  lightAz: WebGLUniformLocation | null;
  lightEl: WebGLUniformLocation | null;
  strip: WebGLUniformLocation | null;
  formation: WebGLUniformLocation | null;
  opacity: WebGLUniformLocation | null;
}

export interface WebGL2QuadContext {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  isReady: () => boolean;
  getUniforms: () => GlassQuadUniforms | null;
  dispose: () => void;
}

export function buildGlassSculptureFragmentShader({
  transparentSky,
}: {
  transparentSky: boolean;
}): string {
  return `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uMorph;       // 0->1 (Knot->Gyroid), 1->2 (Gyroid->Droplets), 2->3 (Droplets->Knot)
uniform float uYaw;
uniform float uPitch;
uniform float uRadius;
uniform float uLightAzimuth;
uniform float uLightElevation;
uniform float uStripAngle;
${transparentSky ? 'uniform float uFormation;\nuniform float uOpacity;' : ''}

${GLASS_SDF_COMMON}

float sculptureDistance(vec3 worldPoint) {
  vec2 rotated = rotate2(uTime * 0.28) * worldPoint.xz;
  vec3 p = vec3(rotated.x, worldPoint.y, rotated.y);
${
  transparentSky
    ? `
  float f = smoothstep(0.18, 0.92, clamp(uFormation, 0.0, 1.0));
  float scale = mix(0.68, 1.0, f);
  p /= scale;`
    : ''
}

  float bound = length(p) - 1.38;
  if (bound > 0.35) {
    return bound${transparentSky ? ' * scale' : ''};
  }

  float m = mod(max(uMorph, 0.0), 3.0);
  float dist;
  if (m < 1.0) {
    float t = smoothstep(0.15, 0.85, m);
    dist = mix(sdfKnot(p, uTime), sdfGyroid(p), t);
  } else if (m < 2.0) {
    float t = smoothstep(0.15, 0.85, m - 1.0);
    dist = mix(sdfGyroid(p), sdfDroplets(p, uTime), t);
  } else {
    float t = smoothstep(0.15, 0.85, m - 2.0);
    dist = mix(sdfDroplets(p, uTime), sdfKnot(p, uTime), t);
  }
${transparentSky ? '  return (dist + (1.0 - f) * 0.14) * scale;' : '  return dist;'}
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
  for (int i = 0; i < 56; i++) {
    if (i >= stepLimit) break;
    float d = sculptureDistance(origin + dir * travel) * distSign;
    if (d < HIT_EPSILON) return travel;
    travel += d * 0.78;
    if (travel > limit) break;
  }
  return -1.0;
}

vec3 studioRadiance(vec3 dir) {
  vec3 bgTop = vec3(0.14, 0.03, 0.05);
  vec3 bgBottom = vec3(0.025, 0.018, 0.02);
  vec3 keyColor = vec3(1.0, 0.94, 0.88);
  vec3 rimColor = vec3(0.75, 0.16, 0.24);

  vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
  vec3 rimDir = lightDirFromAngles(uYaw + uLightAzimuth + 2.67, 0.35);

  float skyMix = pow(clamp(dir.y * 0.5 + 0.5, 0.0, 1.0), 1.5);
  vec3 color = mix(bgBottom, bgTop, skyMix);
  color += keyColor * softbox(dir, keyDir, 24.0, 13.0);
  color += rimColor * softbox(dir, rimDir, 36.0, 9.0);
  color += vec3(0.32, 0.28, 0.26) * softbox(dir, vec3(0.0, 1.0, 0.0), 6.0, 0.65);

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

vec3 traceGlass(vec3 origin, vec3 dir, float hitDist, float ior, float spread) {
  vec3 pos = origin + dir * hitDist;
  vec3 entryN = sculptureNormal(pos);
  vec3 ray = refract(dir, entryN, 1.0 / ior);
  vec3 radiance = vec3(0.0);
  float throughput = 1.0;
  float internalDist = 0.0;

  for (int bounce = 0; bounce < 2; bounce++) {
    vec3 start = pos + ray * 0.004;
    float exitDist = marchSurface(start, ray, -1.0, 5.5, 34);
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
  vec3 tint = vec3(0.95, 0.62, 0.68);
  vec3 absorption = exp(-(vec3(1.0) - tint) * internalDist * 0.72);
  return radiance * absorption;
}

void main() {
${
  transparentSky
    ? `  if (uOpacity <= 0.005 || uFormation <= 0.05) {
    fragColor = vec4(0.0);
    return;
  }`
    : ''
}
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

  float hit = marchSurface(camPos, ray, 1.0, 14.0, 56);
  float floorHit = (ray.y < 0.0) ? (FLOOR_HEIGHT - camPos.y) / ray.y : -1.0;
  vec3 color = vec3(0.0);
  float outAlpha = 1.0;

  if (hit > 0.0 && (floorHit < 0.0 || hit < floorHit)) {
    vec3 pt = camPos + ray * hit;
    vec3 normal = sculptureNormal(pt);
    float reflWeight = fresnelSchlick(-dot(ray, normal));
    vec3 reflected = studioRadiance(reflect(ray, normal));

    vec3 refracted = traceGlass(camPos, ray, hit, GLASS_IOR, 0.018);
    color = mix(refracted, reflected, reflWeight);

    vec3 keyDir = lightDirFromAngles(uYaw + uLightAzimuth, uLightElevation);
    vec3 rimDir = lightDirFromAngles(uYaw + uLightAzimuth + 2.67, 0.35);
    vec3 keyHalf = normalize(keyDir - ray);
    vec3 rimHalf = normalize(rimDir - ray);
    color += vec3(1.0, 0.94, 0.88) * pow(clamp(dot(normal, keyHalf), 0.0, 1.0), 360.0) * 5.2;
    color += vec3(0.85, 0.22, 0.30) * pow(clamp(dot(normal, rimHalf), 0.0, 1.0), 260.0) * 2.4;
${
  transparentSky
    ? `    outAlpha = smoothstep(0.16, 0.62, uFormation) * uOpacity;`
    : ''
}
  } else if (floorHit > 0.0) {
    vec3 floorPt = camPos + ray * floorHit;
    float floorDist = length(floorPt.xz);
${
  transparentSky
    ? `    if (floorDist > 6.2) {
      fragColor = vec4(0.0);
      return;
    }`
    : ''
}
    vec3 reflRay = reflect(ray, vec3(0.0, 1.0, 0.0));
    float reflHit = marchSurface(floorPt + vec3(0.0, 0.003, 0.0), reflRay, 1.0, 7.5, 24);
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
${
  transparentSky
    ? `    float floorMask = 1.0 - smoothstep(2.4, 6.2, floorDist);
    color = floorCol;
    outAlpha = clamp(floorMask * smoothstep(0.42, 0.92, uFormation) * uOpacity, 0.0, 1.0);
    if (outAlpha <= 0.004) {
      fragColor = vec4(0.0);
      return;
    }`
    : `    color = mix(floorCol, studioRadiance(ray), smoothstep(3.0, 8.0, floorDist));`
}
  } else {
${
  transparentSky
    ? `    fragColor = vec4(0.0);
    return;`
    : `    color = studioRadiance(ray);`
}
  }

  color = aces(color * 1.05);
${
  transparentSky
    ? ''
    : `  vec2 centered = vUv - 0.5;
  color *= 1.0 - dot(centered, centered) * 0.65;`
}
  float noise = fract(sin(dot(vUv * 1000.0 + uTime, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  color += noise * 0.012;
  vec3 graded = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 1.05));
  fragColor = vec4(graded, outAlpha);
}
`;
}

export function getResponsiveGlassViewport(canvas: HTMLCanvasElement): {
  width: number;
  height: number;
  radius: number;
} {
  const cw = Math.max(canvas.clientWidth, 1);
  const ch = Math.max(canvas.clientHeight, 1);
  const aspect = Math.max(cw / ch, 0.35);
  const maxDpr = cw < 768 ? 1.25 : 1.5;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const renderScale = cw < 768 ? 0.45 : 0.54;
  const width = Math.max(1, Math.floor(cw * dpr * renderScale));
  const height = Math.max(1, Math.floor(ch * dpr * renderScale));
  const radius = aspect < 1 ? 3.55 / Math.pow(aspect, 0.72) : 3.55;
  return { width, height, radius };
}

export function createWebGL2Quad(
  canvas: HTMLCanvasElement,
  vertexSrc: string,
  fragmentSrc: string,
  alpha: boolean,
  asyncCompile = false
): WebGL2QuadContext | null {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const parallelExt = asyncCompile
    ? (gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null)
    : null;

  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vs || !fs || !program || !vao || !vbo) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    if (vao) gl.deleteVertexArray(vao);
    if (vbo) gl.deleteBuffer(vbo);
    return null;
  }

  gl.shaderSource(vs, vertexSrc);
  gl.compileShader(vs);
  gl.shaderSource(fs, fragmentSrc);
  gl.compileShader(fs);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  let finalized = false;
  let failed = false;
  let uniforms: GlassQuadUniforms | null = null;

  const finalize = (): boolean => {
    if (finalized) return !failed;
    if (parallelExt && !gl.getProgramParameter(program, parallelExt.COMPLETION_STATUS_KHR)) {
      return false;
    }

    const vsOk = gl.getShaderParameter(vs, gl.COMPILE_STATUS);
    const fsOk = gl.getShaderParameter(fs, gl.COMPILE_STATUS);
    const linkOk = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (!vsOk || !fsOk || !linkOk) {
      if (!vsOk) console.warn('WebGL2 VS error:', gl.getShaderInfoLog(vs));
      if (!fsOk) console.warn('WebGL2 FS error:', gl.getShaderInfoLog(fs));
      if (!linkOk) console.warn('WebGL2 link error:', gl.getProgramInfoLog(program));
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      failed = true;
      finalized = true;
      return false;
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    const loc = gl.getAttribLocation(program, 'aPos');
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }
    gl.bindVertexArray(null);

    uniforms = {
      res: gl.getUniformLocation(program, 'uResolution'),
      time: gl.getUniformLocation(program, 'uTime'),
      morph: gl.getUniformLocation(program, 'uMorph'),
      yaw: gl.getUniformLocation(program, 'uYaw'),
      pitch: gl.getUniformLocation(program, 'uPitch'),
      radius: gl.getUniformLocation(program, 'uRadius'),
      lightAz: gl.getUniformLocation(program, 'uLightAzimuth'),
      lightEl: gl.getUniformLocation(program, 'uLightElevation'),
      strip: gl.getUniformLocation(program, 'uStripAngle'),
      formation: gl.getUniformLocation(program, 'uFormation'),
      opacity: gl.getUniformLocation(program, 'uOpacity'),
    };

    finalized = true;
    return true;
  };

  if (!parallelExt) {
    if (!finalize()) {
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      return null;
    }
  }

  return {
    gl,
    program,
    vao,
    vbo,
    isReady: () => finalize(),
    getUniforms: () => {
      if (!finalized) finalize();
      return uniforms;
    },
    dispose: () => {
      if (!finalized) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
