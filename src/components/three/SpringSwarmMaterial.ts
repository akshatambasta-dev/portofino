// WebGL2 / GLSL3 port of spring-choreography (swarm.wgsl + sprites.wgsl)
// Evaluates Motion baked spring + stagger tables on the GPU, supports both
// the opening Spring Choreography shapes (Wave field, Ringed sphere, Torus knot)
// and smooth Motion-spring transitions into the portfolio scroll formations.

export const SWARM_VERTEX_SHADER = /* glsl */ `
precision highp float;
precision highp int;

in vec2 aQuad;         // quad corner in [-1, 1]
in vec4 aSeed;         // (u, v, w, y)
in float aExtra;       // x random seed

uniform mat4 uViewProjection;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uPointerVelocity;
uniform float uPointerStrength;
uniform float uPointerRadius;
uniform float uTime;
uniform float uSpringDuration;
uniform float uSpringPeak;
uniform float uSpread;
uniform float uPixelRatio;
uniform float uSize;
uniform float uStreak;
uniform float uEnergy;
uniform int uBaseShape;
uniform int uActiveCount;
uniform float uLightTheme;
uniform float uConvergence;

// Scroll-state morphing (0 = Spring Choreography intro, 1 = Portfolio scroll shapes)
uniform float uScrollMix;
uniform int uScrollPrevShape;
uniform int uScrollNextShape;
uniform float uScrollElapsed;
uniform float uScrollProgress;
uniform float uScrollVelocity;
uniform int uActiveHub;

// 4 active Spring Choreography segments:
// uSegMeta[k] = vec4(source, goal, coord, row)
// uSegTiming[k] = vec4(elapsed, originX, originY, reach)
uniform vec4 uSegMeta[4];
uniform vec4 uSegTiming[4];

// 4 active click spring bursts: vec4(originX, originY, age, amplitude)
uniform vec4 uBursts[4];

// Lookup tables:
// uSpringTex: 1024 x 1 RGBA32F (r = position s, g = velocity v)
// uStaggerTex: 256 x 4 RGBA32F (r = delay)
uniform sampler2D uSpringTex;
uniform sampler2D uStaggerTex;

out vec2 vLocal;
out vec2 vShape;
out vec3 vColor;
out float vLight;
out float vLiquid;

const float TAU = 6.28318530718;
const float LOOP = 18.0;
const int SPRING_SAMPLES = 1024;
const int STAGGER_BINS = 256;
const float BURST_REACH = 2.4;
const float MAX_STREAK_PX = 56.0;

struct SwarmPoint {
  vec3 pos;
  vec3 color;
};

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

// Smooth 3D value noise for stagger 'noise' pattern
float noise3d(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);
  return mix(nxy0, nxy1, f.z) * 2.0 - 1.0;
}

vec3 rotateX(vec3 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}

vec3 rotateY(vec3 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}

float loopPhase(float t) {
  return (t / LOOP) * TAU;
}

// 0: Wave field (from swarm.wgsl)
SwarmPoint shapeWaves(vec4 seed, float extra, float t) {
  float x = (seed.x - 0.5) * 3.4;
  float z = (seed.y - 0.5) * 2.4;
  if (seed.z < 0.4) {
    x = floor(x * 10.0 + 0.5) / 10.0;
  } else if (seed.z < 0.8) {
    z = floor(z * 10.0 + 0.5) / 10.0;
  }
  float d = length(vec2(x, z + 0.3));
  float phase = loopPhase(t);
  float height = 0.19 * sin(d * 5.5 - phase * 6.0) * exp(-d * 0.4) + 0.07 * sin(x * 2.4 + phase * 3.0);
  float crest = clamp(height * 3.2 + 0.5, 0.0, 1.0);
  // Burgundy Wine (#5B0F18) -> Soft Cream (#F8F1E7) palette
  vec3 deepWine = vec3(0.42, 0.08, 0.14);
  vec3 softCream = vec3(0.97, 0.94, 0.90);
  vec3 col = mix(deepWine, softCream, crest) + vec3(pow(crest, 5.0) * 0.65);
  float edge = max(abs(x) / 1.7, abs(z) / 1.2);
  col *= 1.0 - 0.65 * smoothstep(0.7, 1.0, edge);
  return SwarmPoint(vec3(x, height - 0.05, z), col);
}

// 1: Banded ringed planet / sphere (from swarm.wgsl)
SwarmPoint shapeSphere(vec4 seed, float extra, float t) {
  if (seed.z < 0.27) {
    float r = 1.1 + 0.42 * seed.y;
    float a = seed.x * TAU + loopPhase(t);
    vec3 p = vec3(cos(a) * r, (seed.w - 0.5) * 0.012, sin(a) * r);
    p = rotateX(p, 0.42);
    float bands = 0.55 + 0.45 * sin(r * 70.0) * sin(r * 23.0);
    vec3 ringCol = vec3(0.97, 0.90, 0.80) * (0.45 + 0.75 * bands);
    return SwarmPoint(p, ringCol);
  }
  float z = 1.0 - 2.0 * seed.y;
  float rho = sqrt(max(0.0, 1.0 - z * z));
  float a = seed.x * TAU - loopPhase(t);
  vec3 p = vec3(rho * cos(a), z, rho * sin(a)) * 0.8;
  float latitude = pow(0.5 + 0.5 * cos(z * 42.0), 10.0);
  vec3 col = mix(vec3(0.55, 0.10, 0.18), vec3(0.97, 0.93, 0.88), 0.5 + 0.5 * z) * (0.75 + 1.15 * latitude);
  return SwarmPoint(rotateX(p, 0.42), col);
}

// 2: Porous minimal-surface Gyroid Shell (2-step Newton projection onto g(p) = 0)
SwarmPoint shapeGyroid(vec4 seed, float extra, float t) {
  float phi = acos(1.0 - 2.0 * seed.y);
  float theta = seed.x * TAU;
  float r = 0.42 + 0.62 * pow(max(seed.z, 0.01), 0.38);
  vec3 p = vec3(sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta)) * r;

  float freq = 5.0;
  for (int i = 0; i < 2; i++) {
    vec3 sp = sin(p * freq);
    vec3 cp = cos(p * freq);
    float g = sp.x * cp.y + sp.y * cp.z + sp.z * cp.x;
    vec3 grad = vec3(
      cp.x * cp.y - sp.z * sp.x,
      cp.y * cp.z - sp.x * sp.y,
      cp.z * cp.x - sp.y * sp.z
    ) * freq;
    p -= grad * (g / max(dot(grad, grad), 1e-4));
  }

  float rad = length(p);
  if (rad > 1.04) {
    p *= 1.04 / rad;
  }
  p = rotateX(rotateY(p, loopPhase(t)), 0.24) * 0.98;
  float ridge = clamp(0.5 + 0.5 * sin(rad * 6.0 + extra * 3.0), 0.0, 1.0);
  vec3 col = mix(vec3(0.46, 0.08, 0.15), vec3(0.98, 0.94, 0.90), ridge) * 1.15;
  return SwarmPoint(p, col);
}

// 3: Portfolio Thinking — 3-Hub Neural Network
SwarmPoint shapeThinking(vec4 seed, float extra, float t) {
  vec3 pos;
  if (seed.z < 0.65) {
    int hubIdx = int(floor(seed.x * 3.0)) % 3;
    vec3 hub = hubIdx == 0 ? vec3(-1.35, 0.85, 0.0) : (hubIdx == 1 ? vec3(1.35, 0.72, -0.35) : vec3(0.0, -1.1, 0.4));
    float spread = 0.42 + extra * 0.45;
    float a = seed.y * TAU + t * 0.15;
    float elev = (seed.w - 0.5) * 3.14159;
    pos = hub + vec3(spread * cos(a) * cos(elev), spread * sin(elev), spread * sin(a) * cos(elev));
  } else {
    float r = 1.9 + extra * 0.65;
    float theta = seed.x * TAU;
    float phi = acos(clamp(2.0 * seed.y - 1.0, -1.0, 1.0));
    pos = vec3(r * sin(phi) * cos(theta), r * sin(phi) * sin(theta), r * cos(phi));
  }
  float hubHighlight = float(uActiveHub) * 0.33;
  vec3 col = mix(vec3(0.45, 0.09, 0.15), vec3(0.97, 0.94, 0.90), fract(seed.z + hubHighlight));
  return SwarmPoint(pos, col);
}

// 4: Portfolio Systems — Structured Architectural Waveform
SwarmPoint shapeSystems(vec4 seed, float extra, float t) {
  float nx = (seed.x - 0.5) * 3.8;
  float ny = (seed.y - 0.5) * 2.6;
  float nz = sin(nx * 2.4 + t * 0.4) * 0.42 + cos(ny * 2.8 - t * 0.3) * 0.28;
  float ridge = clamp(nz * 0.8 + 0.5, 0.0, 1.0);
  vec3 col = mix(vec3(0.46, 0.09, 0.16), vec3(0.97, 0.94, 0.90), ridge);
  return SwarmPoint(vec3(nx, ny, nz), col);
}

// 5: Portfolio Experiments — 3 Constellation Clusters
SwarmPoint shapeExperiments(vec4 seed, float extra, float t) {
  int cIdx = int(floor(seed.x * 3.0)) % 3;
  vec3 center = cIdx == 0 ? vec3(-1.5, -0.2, 0.0) : (cIdx == 1 ? vec3(0.0, 1.05, -0.25) : vec3(1.5, -0.35, 0.25));
  float r = 0.42 + extra * 0.45;
  float theta = seed.y * TAU + t * 0.12;
  float phi = acos(clamp(2.0 * seed.w - 1.0, -1.0, 1.0));
  vec3 pos = center + vec3(r * sin(phi) * cos(theta), r * sin(phi) * sin(theta), r * cos(phi));
  vec3 col = mix(vec3(0.50, 0.10, 0.18), vec3(0.97, 0.94, 0.90), seed.z);
  return SwarmPoint(pos, col);
}

// 6: Portfolio Proof — 4 Concentric Gyroscopic Orbit Rings
SwarmPoint shapeProof(vec4 seed, float extra, float t) {
  int ringIdx = int(floor(seed.z * 4.0)) % 4;
  float radius = ringIdx == 0 ? 0.95 : (ringIdx == 1 ? 1.4 : (ringIdx == 2 ? 1.85 : 2.3));
  float tilt = ringIdx == 0 ? 0.25 : (ringIdx == 1 ? -0.45 : (ringIdx == 2 ? 0.6 : -0.25));
  float angle = seed.x * TAU + t * (0.08 + float(ringIdx) * 0.03);
  float thick = (seed.y - 0.5) * 0.09;
  vec3 pos = vec3(
    (radius + thick) * cos(angle),
    (radius + thick) * sin(angle) * cos(tilt),
    (radius + thick) * sin(angle) * sin(tilt)
  );
  vec3 col = mix(vec3(0.38, 0.07, 0.12), vec3(0.97, 0.94, 0.90), float(ringIdx) / 3.0);
  return SwarmPoint(pos, col);
}

// 7: Portfolio Channel — Resolution Core + Ring
SwarmPoint shapeChannel(vec4 seed, float extra, float t) {
  if (seed.z < 0.25) {
    float a = seed.x * TAU + t * 0.2;
    float r = 1.65 + (seed.y - 0.5) * 0.35;
    vec3 p = rotateX(vec3(cos(a) * r, (seed.w - 0.5) * 0.04, sin(a) * r), -0.48);
    return SwarmPoint(p, vec3(0.55, 0.10, 0.18));
  }
  float z = 1.0 - 2.0 * seed.y;
  float rho = sqrt(max(0.0, 1.0 - z * z));
  float a = seed.x * TAU - t * 0.15;
  float r = 1.05 + (extra - 0.5) * 0.12;
  vec3 p = vec3(rho * cos(a), z, rho * sin(a)) * r;
  vec3 col = mix(vec3(0.45, 0.08, 0.14), vec3(0.97, 0.94, 0.90), 0.5 + 0.5 * z);
  return SwarmPoint(p, col);
}

SwarmPoint shapeAt(int id, vec4 seed, float extra, float t) {
  if (id == 0) return shapeWaves(seed, extra, t);
  if (id == 1) return shapeSphere(seed, extra, t);
  if (id == 2) return shapeGyroid(seed, extra, t);
  if (id == 3) return shapeThinking(seed, extra, t);
  if (id == 4) return shapeSystems(seed, extra, t);
  if (id == 5) return shapeExperiments(seed, extra, t);
  if (id == 6) return shapeProof(seed, extra, t);
  return shapeChannel(seed, extra, t);
}

vec2 springAt(float tau) {
  if (tau <= 0.0) return vec2(0.0);
  if (tau >= uSpringDuration) return vec2(1.0, 0.0);
  float f = (tau / max(uSpringDuration, 1e-4)) * float(SPRING_SAMPLES - 1);
  int i = int(floor(f));
  int j = min(i + 1, SPRING_SAMPLES - 1);
  vec2 a = texelFetch(uSpringTex, ivec2(i, 0), 0).rg;
  vec2 b = texelFetch(uSpringTex, ivec2(j, 0), 0).rg;
  return mix(a, b, f - float(i));
}

float staggerAt(int row, float coord) {
  float f = clamp(coord, 0.0, 1.0) * float(STAGGER_BINS - 1);
  int i = int(floor(f));
  int j = min(i + 1, STAGGER_BINS - 1);
  float a = texelFetch(uStaggerTex, ivec2(i, row), 0).r;
  float b = texelFetch(uStaggerTex, ivec2(j, row), 0).r;
  return mix(a, b, f - float(i));
}

vec3 projectPoint(vec3 p) {
  vec4 clip = uViewProjection * vec4(p, 1.0);
  float w = max(clip.w, 0.05);
  return vec3(clip.xy / w, clip.w);
}

vec2 aspectScale() {
  return vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
}

float staggerCoord(int coordType, int sourceId, vec2 origin, float reach, vec3 startPos) {
  if (coordType == 0) return length(startPos) / 1.3;
  if (coordType == 1) return projectPoint(startPos).x * 0.5 + 0.5;
  if (coordType == 2) return 0.5 + 0.62 * noise3d(startPos * 2.4 + vec3(float(sourceId) * 3.7, 0.0, 0.0));
  if (coordType == 3) return fract(atan(startPos.z, startPos.x) / TAU + 0.5 + length(startPos.xz) * 0.45);
  vec2 offset = (projectPoint(startPos).xy - origin) * aspectScale();
  return length(offset) * reach;
}

void main() {
  float t = uTime;
  vec4 seed = aSeed;
  float extra = aExtra;

  // 1. Evaluate active Spring Choreography timeline state
  SwarmPoint prevPt = shapeAt(uBaseShape, seed, extra, t);
  vec3 introPos = prevPt.pos;
  vec3 introCol = prevPt.color;
  vec3 introVel = vec3(0.0);
  float overshoot = 0.0;

  for (int k = 0; k < 4; k++) {
    if (k >= uActiveCount) break;
    vec4 meta = uSegMeta[k];
    vec4 timing = uSegTiming[k];
    int segSource = int(meta.x + 0.5);
    int segGoal = int(meta.y + 0.5);
    int segCoord = int(meta.z + 0.5);
    int segRow = int(meta.w + 0.5);
    float segElapsed = timing.x;

    SwarmPoint toPt = shapeAt(segGoal, seed, extra, t);
    vec3 startPos = shapeAt(segSource, seed, extra, t - segElapsed).pos;
    float delay = staggerAt(segRow, staggerCoord(segCoord, segSource, timing.yz, timing.w, startPos)) + seed.w * 0.08 * uSpread;
    float tau = segElapsed - delay;
    vec2 s = springAt(tau);
    vec3 stepDelta = toPt.pos - prevPt.pos;
    introPos += stepDelta * s.x;
    introVel += stepDelta * s.y;
    introCol += (toPt.color - prevPt.color) * clamp(s.x, 0.0, 1.0);
    overshoot += max(s.x - 1.0, 0.0) * length(stepDelta);
    prevPt = toPt;
  }

  // 2. Evaluate Scroll Portfolio formation + smooth Motion-spring morphing
  SwarmPoint prevScrollPt = shapeAt(uScrollPrevShape, seed, extra, t);
  SwarmPoint nextScrollPt = shapeAt(uScrollNextShape, seed, extra, t);
  float scrollDelay = staggerAt(2, clamp(length(prevScrollPt.pos) / 1.8, 0.0, 1.0)) + seed.w * 0.06;
  vec2 scrollS = springAt(uScrollElapsed - scrollDelay);
  vec3 scrollStep = nextScrollPt.pos - prevScrollPt.pos;
  vec3 scrollPos = prevScrollPt.pos + scrollStep * scrollS.x;
  vec3 scrollVel = scrollStep * scrollS.y;
  vec3 scrollCol = mix(prevScrollPt.color, nextScrollPt.color, clamp(scrollS.x, 0.0, 1.0));
  overshoot += max(scrollS.x - 1.0, 0.0) * length(scrollStep) * uScrollMix;

  // Blend smoothly between Intro Spring Choreography & Portfolio Scroll Formation
  vec3 worldPos = mix(introPos, scrollPos, uScrollMix);
  vec3 velocity = mix(introVel, scrollVel, uScrollMix);
  vec3 baseColor = mix(introCol, scrollCol, uScrollMix);

  // Subtle Lenis scroll rotation & vertical momentum drift when scrolled past intro
  if (uScrollMix > 0.01) {
    worldPos = rotateY(worldPos, uScrollProgress * 1.15 * uScrollMix);
    worldPos.y -= clamp(uScrollVelocity * 0.004, -0.25, 0.25) * uScrollMix;
  }

  // Coalescence Phase (#proof -> #channel): particles spiral into sleek liquid streams and droplets
  float conv = clamp(uConvergence, 0.0, 1.0);
  float liqMix = smoothstep(0.04, 0.56, conv);
  float coreMix = smoothstep(0.42, 0.94, conv);
  float liqPhase = liqMix;
  if (conv > 0.001) {
    int dropIdx = int(floor(seed.z * 5.0)) % 5;
    float dIdx = float(dropIdx);
    vec3 dropCenter = vec3(
      sin(t * 0.7 + dIdx * 2.1),
      cos(t * 0.5 + dIdx * 1.3) * 0.6,
      sin(t * 0.6 + dIdx * 0.7 + 1.0)
    ) * 0.55;
    // Concentrate particles along curved liquid droplet shells + spiraling ribbons
    float dropR = 0.34 + 0.09 * (seed.w - 0.5) + 0.06 * sin(dIdx * 3.0 + t);
    float theta = seed.x * TAU + t * 0.85 + conv * 4.6;
    float phi = acos(clamp(2.0 * seed.y - 1.0, -1.0, 1.0));
    vec3 blobOffset = vec3(sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta)) * dropR;
    vec3 blobPos = dropCenter + blobOffset;

    float swirlAngle = (1.0 - conv) * 1.6 + conv * 5.2 + length(worldPos.xy) * 1.45;
    vec3 swirledPos = rotateY(rotateX(worldPos, conv * 0.45), swirlAngle * liqMix);
    float fluidWave = noise3d(swirledPos * 1.7 + vec3(0.0, t * 0.45, conv * 2.5));
    swirledPos += vec3(
      fluidWave * 0.24,
      sin(t * 1.15 + seed.x * 8.0) * 0.16,
      fluidWave * 0.22
    ) * liqMix * (1.0 - coreMix);

    vec3 gathered = mix(swirledPos, blobPos, liqMix);
    vec3 finalCore = dropCenter * 0.78 + blobOffset * 0.72;
    vec3 nextPos = mix(gathered, finalCore, coreMix);
    // Add tangential vortex flow so velocity streaks elongate particles into silky liquid ribbons
    vec3 vortexTangent = normalize(vec3(-nextPos.z, 0.35 * sin(t + dIdx), nextPos.x) + vec3(1e-4));
    velocity += ((nextPos - worldPos) * (1.25 * liqMix + 1.5 * coreMix) + vortexTangent * (2.4 * liqMix * (1.0 - 0.4 * coreMix)));
    worldPos = nextPos;

    // Luminous crimson glass body with glossy champagne highlight ribbons
    float rim = pow(clamp(0.5 + 0.5 * sin(phi * 2.0 + theta * 2.0 + t * 0.9), 0.0, 1.0), 3.0);
    vec3 liquidWine = mix(
      vec3(0.52, 0.08, 0.14),
      vec3(0.98, 0.90, 0.84),
      rim * 0.75
    );
    baseColor = mix(baseColor, liquidWine, smoothstep(0.12, 0.72, conv));
  }

  // 3. Project & apply velocity streak + pointer Gaussian field + click spring bursts
  float speed = length(velocity) / max(uSpringPeak * 1.6, 1e-3);
  vec3 head = projectPoint(worldPos);
  vec2 ndc = head.xy;
  vec3 tail = projectPoint(worldPos - velocity * uStreak * smoothstep(0.12, 0.7, speed));
  vec2 aspect = aspectScale();
  vec2 streak = (ndc - tail.xy) * aspect;
  float heat = 0.0;

  // Pointer Gaussian push & velocity wake
  vec2 toParticle = (ndc - uPointer) * aspect;
  float radius = uPointerRadius * 2.0 / max(uResolution.y, 1.0);
  float r2 = dot(toParticle, toParticle);
  float field = exp(-r2 / max(radius * radius, 1e-6)) * uPointerStrength;
  float wake = exp(-r2 / max(radius * radius * 2.5, 1e-6)) * uPointerStrength;
  vec2 offset = toParticle / max(sqrt(r2), 1e-4) * radius * 0.6 * field + uPointerVelocity * 0.045 * wake;
  heat += field * 0.75;

  // Click Spring Bursts
  for (int b = 0; b < 4; b++) {
    vec4 burst = uBursts[b];
    if (burst.w <= 0.0) continue;
    vec2 d = (ndc - burst.xy) * aspect;
    float r = length(d);
    float tau = burst.z - staggerAt(3, r / BURST_REACH);
    float fall = burst.w / (1.0 + r * r * 3.0);
    vec2 dir = d / max(r, 1e-3);
    float nowV = springAt(tau).y / max(uSpringPeak, 1e-3);
    float beforeV = springAt(tau - uStreak).y / max(uSpringPeak, 1e-3);
    offset += dir * fall * nowV;
    streak += dir * fall * (nowV - beforeV);
    heat += abs(nowV) * fall * 5.0;
  }
  ndc += offset / aspect;

  // Clamp extreme streaks
  vec2 streakPx = streak * uResolution.y * 0.5;
  float streakLen = length(streakPx);
  float maxStreak = MAX_STREAK_PX * uPixelRatio;
  if (streakLen > maxStreak) {
    streak *= maxStreak / streakLen;
  }

  // 4. Expand capsule quad around streak axis (sprites.wgsl)
  float perspective = clamp(4.7 / max(head.z, 0.1), 0.6, 1.8);
  float liquidScale = 1.0 + 0.42 * liqPhase * (1.0 - 0.4 * coreMix);
  float pSize = (head.z > 0.05) ? uSize * uPixelRatio * perspective * (0.75 + 0.5 * extra) * liquidScale : 0.0;
  if (pSize <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    vLocal = vec2(0.0);
    vShape = vec2(0.0);
    vColor = vec3(0.0);
    vLight = uLightTheme;
    vLiquid = 0.0;
    return;
  }

  vec2 halfRes = uResolution * 0.5;
  vec2 streakScreen = (streak / aspect) * halfRes;
  float span = length(streakScreen);
  vec2 axis = span > 0.25 ? streakScreen / span : vec2(1.0, 0.0);
  vec2 normal = vec2(-axis.y, axis.x);
  float sparkRadius = max(pSize, 1.0) * 0.5;
  float reach = sparkRadius + 1.0;
  float halfLength = span * 0.5;
  vec2 center = ndc * halfRes - streakScreen * 0.5;
  vec2 local = vec2(aQuad.x * (halfLength + reach), aQuad.y * reach);
  vec2 pixel = center + axis * local.x + normal * local.y;

  gl_Position = vec4(pixel / halfRes, 0.0, 1.0);
  vLocal = local;
  vShape = vec2(halfLength, sparkRadius);
  float effectiveLight = uLightTheme * (1.0 - smoothstep(0.18, 0.52, conv));
  vLight = effectiveLight;
  vLiquid = liqPhase;

  float coverage = min(pSize, 1.0);
  // Palette shading: compensate additive over-accumulation while preserving glossy liquid streaks
  float densityDamp = mix(1.0, 0.20, smoothstep(0.18, 0.82, conv));
  vec3 darkShade = (baseColor * (1.0 + speed * 0.45) + vec3(0.97, 0.90, 0.80) * (overshoot * 1.8 + heat * 0.75)) * densityDamp;
  vec3 lightShade = mix(vec3(0.357, 0.059, 0.094), vec3(0.14, 0.10, 0.11), clamp(speed + seed.z * 0.4, 0.0, 1.0));
  vec3 shade = mix(darkShade * uEnergy * (0.75 + 0.55 * seed.z), lightShade * (0.9 + heat * 0.35), effectiveLight);
  float streakAtten = sparkRadius / (sparkRadius + halfLength);
  vColor = mix(shade * coverage * streakAtten, shade * coverage, effectiveLight);
}
`;

export const SWARM_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

in vec2 vLocal;
in vec2 vShape;
in vec3 vColor;
in float vLight;
in float vLiquid;

uniform float uOpacity;

out vec4 fragColor;

void main() {
  if (uOpacity <= 0.005) {
    discard;
  }
  float halfLength = vShape.x;
  float radius = vShape.y;
  float along = clamp(vLocal.x, -halfLength, halfLength);
  float gap = length(vec2(vLocal.x - along, vLocal.y));
  float falloff = gap / (radius + 0.5);
  float coreCurve = mix(2.2, 1.55, vLiquid);
  float core = exp(-falloff * falloff * coreCurve);
  if (core < 0.004) {
    discard;
  }
  float toward = halfLength > 0.1 ? (along / halfLength) * 0.5 + 0.5 : 1.0;
  float ramp = 0.3 + 0.7 * toward * toward;
  float streakAtten = radius / (radius + halfLength);
  float liquidGloss = 1.0 + vLiquid * 0.22 * smoothstep(0.35, 0.9, core);
  float alpha = (vLight > 0.5 ? core * 0.45 * streakAtten : core * mix(1.0, 0.45, vLiquid)) * uOpacity;
  fragColor = vec4(vColor * ramp * liquidGloss * uOpacity, alpha);
}
`;
