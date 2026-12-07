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
  for (int i = 0; i < 6; i++) {
    float idx = float(i);
    vec3 center = vec3(
      sin(time * 0.7 + idx * 2.1),
      cos(time * 0.5 + idx * 1.3) * 0.6,
      sin(time * 0.6 + idx * 0.7 + 1.0)
    ) * 0.55;
    float radius = 0.42 + sin(idx * 3.0 + time) * 0.1;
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

export interface WebGL2QuadContext {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  dispose: () => void;
}

export function createWebGL2Quad(
  canvas: HTMLCanvasElement,
  vertexSrc: string,
  fragmentSrc: string,
  alpha: boolean
): WebGL2QuadContext | null {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('WebGL2 shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, vertexSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('WebGL2 link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vao || !vbo) {
    if (vao) gl.deleteVertexArray(vao);
    if (vbo) gl.deleteBuffer(vbo);
    gl.deleteProgram(program);
    return null;
  }

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  return {
    gl,
    program,
    vao,
    vbo,
    dispose: () => {
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
