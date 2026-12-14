import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  animate,
  frameData,
  motionValue,
  springValue,
  type AnimationPlaybackControls,
  type AnimationSequence,
  type MotionValue,
} from 'motion';
import {
  BURST_SPREAD,
  DEFAULT_SPRING,
  DEFAULT_STAGGER,
  LOOP,
  MAX_ACTIVE,
  PATTERNS,
  SEGMENT,
  SHAPES,
  SPRING_SAMPLES,
  STAGGER_BINS,
  STAGGER_ROWS,
  activeSegments,
  arrivalCue,
  bakeSpring,
  bakeStagger,
  baseShape,
  cameraAt,
  criticallyDamped,
  lookAtOrigin,
  morphWindow,
  patternFor,
  pullback,
  wrapTime,
} from './choreography';
import { SWARM_FRAGMENT_SHADER, SWARM_VERTEX_SHADER } from './SpringSwarmMaterial';
import { scrollStore } from '../../lib/scrollStore';

export type SceneState =
  | 'intro'
  | 'thinking'
  | 'systems'
  | 'experiments'
  | 'proof'
  | 'channel';

interface MorphingParticlesProps {
  sceneState: SceneState;
  reducedMotion?: boolean;
  activeHubIndex?: number;
  isLightTheme?: boolean;
}

interface LiveBurst {
  origin: [number, number];
  age: number;
  amplitude: number;
  born: number;
}

const PARTICLE_COUNT = 16384;
const MAX_BURSTS = 4;
const BURST_AMPLITUDE = 0.22;

function mapSceneToShapeId(state: SceneState): number {
  switch (state) {
    case 'thinking':
      return 3;
    case 'systems':
      return 4;
    case 'experiments':
      return 5;
    case 'proof':
      return 6;
    case 'channel':
      return 7;
    default:
      return 0;
  }
}

function hashU32(x: number): number {
  let v = x >>> 0;
  v = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  v = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  return (v ^ (v >>> 16)) >>> 0;
}

export const MorphingParticles: React.FC<MorphingParticlesProps> = ({
  sceneState,
  reducedMotion = false,
  activeHubIndex = 0,
  isLightTheme = false,
}) => {
  const { size, gl } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);

  // Listen for external shape jump requests from HeroLanding micro-controls
  const jumpRequestRef = useRef<number | null>(null);

  // Build InstancedBufferGeometry with exact R2 + hash seeds from swarm.wgsl
  const geometry = useMemo(() => {
    const isCoarse =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const count = isCoarse ? 10240 : PARTICLE_COUNT;

    const geom = new THREE.InstancedBufferGeometry();
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    geom.setAttribute('aQuad', new THREE.BufferAttribute(quad, 2));
    geom.setIndex([0, 1, 2, 2, 1, 3]);

    const seeds = new Float32Array(count * 4);
    const extras = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const u = ((Math.imul(i, 3242174889) + 2147483648) >>> 8) / 16777216.0;
      const v = ((Math.imul(i, 2447445414) + 2147483648) >>> 8) / 16777216.0;
      const h = hashU32((Math.imul(i, 747796405) + 2891336453) >>> 0);
      const g = hashU32(h ^ 0x9e3779b9);
      const w = (h >>> 0) / 4294967296.0;
      const x = (g >>> 0) / 4294967296.0;
      const y = (hashU32((g + 0x68bc21eb) >>> 0) >>> 0) / 4294967296.0;

      seeds[i * 4] = u;
      seeds[i * 4 + 1] = v;
      seeds[i * 4 + 2] = w;
      seeds[i * 4 + 3] = y;
      extras[i] = x;
    }

    geom.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    geom.setAttribute('aExtra', new THREE.InstancedBufferAttribute(extras, 1));
    geom.instanceCount = count;
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    return geom;
  }, []);

  // Bake Motion spring + stagger tables into RGBA32F DataTextures
  const { springTable, springTex, staggerTex } = useMemo(() => {
    const springSettings = reducedMotion ? criticallyDamped(DEFAULT_SPRING) : DEFAULT_SPRING;
    const baked = bakeSpring(springSettings);
    const staggerData = bakeStagger(DEFAULT_STAGGER.spread, DEFAULT_STAGGER.ease);

    const sData = new Float32Array(SPRING_SAMPLES * 4);
    for (let i = 0; i < SPRING_SAMPLES; i++) {
      sData[i * 4] = baked.values[i * 2] ?? 1;
      sData[i * 4 + 1] = baked.values[i * 2 + 1] ?? 0;
    }
    const sTex = new THREE.DataTexture(sData, SPRING_SAMPLES, 1, THREE.RGBAFormat, THREE.FloatType);
    sTex.minFilter = THREE.NearestFilter;
    sTex.magFilter = THREE.NearestFilter;
    sTex.needsUpdate = true;

    const stData = new Float32Array(STAGGER_ROWS.length * STAGGER_BINS * 4);
    for (let row = 0; row < STAGGER_ROWS.length; row++) {
      for (let bin = 0; bin < STAGGER_BINS; bin++) {
        const idx = row * STAGGER_BINS + bin;
        stData[idx * 4] = staggerData[idx] ?? 0;
      }
    }
    const stTex = new THREE.DataTexture(
      stData,
      STAGGER_BINS,
      STAGGER_ROWS.length,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    stTex.minFilter = THREE.NearestFilter;
    stTex.magFilter = THREE.NearestFilter;
    stTex.needsUpdate = true;

    return { springTable: baked, springTex: sTex, staggerTex: stTex };
  }, [reducedMotion]);

  // Create RawShaderMaterial (GLSL3)
  const material = useMemo(() => {
    return new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: SWARM_VERTEX_SHADER,
      fragmentShader: SWARM_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uViewProjection: { value: new THREE.Matrix4() },
        uResolution: { value: new THREE.Vector2(1280, 800) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPointerVelocity: { value: new THREE.Vector2(0, 0) },
        uPointerStrength: { value: 0 },
        uPointerRadius: { value: 120 },
        uTime: { value: 0 },
        uSpringDuration: { value: springTable.duration },
        uSpringPeak: { value: springTable.peakVelocity },
        uSpread: { value: DEFAULT_STAGGER.spread },
        uPixelRatio: { value: 1 },
        uSize: { value: 2.35 },
        uStreak: { value: reducedMotion ? 0 : 0.018 },
        uEnergy: { value: 0.72 },
        uBaseShape: { value: 0 },
        uActiveCount: { value: 0 },
        uLightTheme: { value: 0 },
        uConvergence: { value: 0 },
        uOpacity: { value: 1 },
        uScrollMix: { value: 0 },
        uScrollPrevShape: { value: 0 },
        uScrollNextShape: { value: 3 },
        uScrollElapsed: { value: 0 },
        uScrollProgress: { value: 0 },
        uScrollVelocity: { value: 0 },
        uActiveHub: { value: 0 },
        uSegMeta: {
          value: [
            new THREE.Vector4(),
            new THREE.Vector4(),
            new THREE.Vector4(),
            new THREE.Vector4(),
          ],
        },
        uSegTiming: {
          value: [
            new THREE.Vector4(),
            new THREE.Vector4(),
            new THREE.Vector4(),
            new THREE.Vector4(),
          ],
        },
        uBursts: {
          value: [
            new THREE.Vector4(),
            new THREE.Vector4(),
            new THREE.Vector4(),
            new THREE.Vector4(),
          ],
        },
        uSpringTex: { value: springTex },
        uStaggerTex: { value: staggerTex },
      },
    });
  }, [springTable, springTex, staggerTex, reducedMotion]);

  // Switch blending & lightness smoothly when page enters Soft Cream light theme
  useEffect(() => {
    material.blending = isLightTheme ? THREE.NormalBlending : THREE.AdditiveBlending;
    material.needsUpdate = true;
  }, [isLightTheme, material]);

  // Motion timeline & sprung pointer physics
  const motionStateRef = useRef<{
    playhead: MotionValue<number>;
    pointerX: MotionValue<number>;
    pointerY: MotionValue<number>;
    pushTarget: MotionValue<number>;
    sprungX: MotionValue<number>;
    sprungY: MotionValue<number>;
    push: MotionValue<number>;
    controls?: AnimationPlaybackControls;
    jump?: AnimationPlaybackControls;
  } | null>(null);

  const burstsRef = useRef<LiveBurst[]>([]);
  const originsRef = useRef<Map<number, [number, number]>>(new Map());
  const lastPointerRef = useRef<[number, number]>([0, 0]);
  const hoveringRef = useRef(false);
  const pressedRef = useRef<{ x: number; y: number } | null>(null);
  const wallRef = useRef(0);

  // Scroll transition tracking
  const scrollStateRef = useRef({
    lastScene: sceneState,
    prevShape: 0,
    nextShape: 0,
    elapsed: 10,
    mix: sceneState === 'intro' ? 0 : 1,
    returningToIntro: false,
    cameraTargetY: sceneState === 'intro' ? 0.72 : 0,
    cameraDistMult: sceneState === 'intro' ? 1.32 : 1.0,
    lightMix: isLightTheme ? 1 : 0,
    convergence: 0,
  });

  useEffect(() => {
    const playhead = motionValue(0);
    const pointerX = motionValue(0);
    const pointerY = motionValue(0);
    const pushTarget = motionValue(0);
    const sprungX = springValue(pointerX, { stiffness: 260, damping: 24 }) as MotionValue<number>;
    const sprungY = springValue(pointerY, { stiffness: 260, damping: 24 }) as MotionValue<number>;
    const push = springValue(pushTarget, { stiffness: 170, damping: 9 }) as MotionValue<number>;

    const seq = SHAPES.flatMap((shape, k) => [
      shape.id,
      [playhead, [k * SEGMENT, (k + 1) * SEGMENT], { duration: SEGMENT, ease: 'linear' }],
    ]) as AnimationSequence;

    const controls = animate(seq, { repeat: Infinity });
    controls.speed = reducedMotion ? 0.55 : 1;

    motionStateRef.current = {
      playhead,
      pointerX,
      pointerY,
      pushTarget,
      sprungX,
      sprungY,
      push,
      controls,
    };

    const fireBurst = (origin: [number, number]) => {
      const list = burstsRef.current;
      if (list.length >= MAX_BURSTS) list.shift();
      list.push({
        origin,
        age: 0,
        amplitude: BURST_AMPLITUDE * (reducedMotion ? 0.35 : 1),
        born: wallRef.current,
      });
    };

    const toNdc = (e: PointerEvent): [number, number] => [
      (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
      1 - (e.clientY / Math.max(window.innerHeight, 1)) * 2,
    ];

    const onPointerMove = (e: PointerEvent) => {
      const [x, y] = toNdc(e);
      lastPointerRef.current = [x, y];
      if (!hoveringRef.current && e.pointerType === 'mouse') {
        pointerX.jump(x);
        pointerY.jump(y);
        sprungX.jump(x);
        sprungY.jump(y);
      }
      pointerX.set(x);
      pointerY.set(y);
      if (e.pointerType === 'mouse' || pressedRef.current) {
        hoveringRef.current = true;
        pushTarget.set(1);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, textarea, select, [role="button"], [role="tab"]')) {
        return;
      }
      const [x, y] = toNdc(e);
      pressedRef.current = { x: e.clientX, y: e.clientY };
      lastPointerRef.current = [x, y];
      if (e.pointerType !== 'mouse') {
        pointerX.jump(x);
        pointerY.jump(y);
        sprungX.jump(x);
        sprungY.jump(y);
      }
      hoveringRef.current = true;
      pushTarget.set(1);
    };

    const onPointerUp = (e: PointerEvent) => {
      const start = pressedRef.current;
      pressedRef.current = null;
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) {
        fireBurst(toNdc(e));
        window.dispatchEvent(
          new CustomEvent('atelier-pulse', {
            detail: { x: e.clientX, y: e.clientY },
          })
        );
      }
      if (e.pointerType !== 'mouse') {
        hoveringRef.current = false;
        pushTarget.set(0);
      }
    };

    const onPointerLeave = () => {
      hoveringRef.current = false;
      pushTarget.set(0);
    };

    const onShapeJump = (e: Event) => {
      const idx = (e as CustomEvent<{ index: number }>).detail?.index;
      if (typeof idx === 'number') {
        jumpRequestRef.current = idx;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('spring-shape-jump', onShapeJump);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('spring-shape-jump', onShapeJump);
      motionStateRef.current?.jump?.stop();
      controls.stop();
      for (const mv of [sprungX, sprungY, push, pointerX, pointerY, pushTarget, playhead]) {
        mv.destroy();
      }
    };
  }, [reducedMotion]);

  // Dispose GPU assets on unmount
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      springTex.dispose();
      staggerTex.dispose();
    };
  }, [geometry, material, springTex, staggerTex]);

  useFrame((_, delta) => {
    const ms = motionStateRef.current;
    if (!ms) return;

    const dt = Math.min(Math.max(delta || frameData.delta / 1000, 0), 0.05);
    wallRef.current += dt;

    // Handle manual shape jump from hero pill controls
    if (jumpRequestRef.current !== null && ms.controls) {
      const targetShape = jumpRequestRef.current;
      jumpRequestRef.current = null;
      ms.jump?.stop();
      const from = ms.controls.time;
      const cue = arrivalCue(targetShape);
      let d = wrapTime(cue - from);
      if (d > LOOP / 2) d -= LOOP;
      const to = from + d < 0 ? from + d + LOOP : from + d;
      const timeline = ms.controls;
      timeline.pause();
      ms.jump = animate(from, to, {
        duration: 1.0,
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (val) => {
          timeline.time = val;
        },
        onComplete: () => {
          ms.jump = undefined;
          timeline.play();
        },
      });
    }

    const time = wrapTime(ms.playhead.get());
    const inFlight = morphWindow(DEFAULT_STAGGER.spread, springTable.duration);
    const segments = activeSegments(time, inFlight);

    for (const idx of originsRef.current.keys()) {
      if (!segments.some((s) => s.index === idx)) originsRef.current.delete(idx);
    }
    for (const seg of segments) {
      if (!originsRef.current.has(seg.index)) originsRef.current.set(seg.index, lastPointerRef.current);
    }

    const bursts = burstsRef.current;
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]!;
      b.age = wallRef.current - b.born;
      if (b.age > BURST_SPREAD + springTable.duration) {
        bursts.splice(i, 1);
      }
    }

    // Handle scroll-driven transitions between intro Spring Choreography & Portfolio shapes
    const st = scrollStateRef.current;
    if (sceneState !== st.lastScene) {
      const prevWasIntro = st.lastScene === 'intro';
      const nextIsIntro = sceneState === 'intro';
      const currentIntroId = baseShape(time, segments);
      const prevShapeId = prevWasIntro ? currentIntroId : mapSceneToShapeId(st.lastScene);
      const nextShapeId = nextIsIntro ? currentIntroId : mapSceneToShapeId(sceneState);

      st.prevShape = prevShapeId;
      st.nextShape = nextShapeId;
      st.elapsed = 0;
      st.mix = 1;
      st.returningToIntro = nextIsIntro;
      st.lastScene = sceneState;
    }

    st.elapsed += dt;
    if (st.returningToIntro) {
      st.nextShape = baseShape(time, segments);
      const returnProgress = Math.min(st.elapsed / (springTable.duration + 0.4), 1);
      if (returnProgress >= 1) {
        st.mix = 0;
        st.returningToIntro = false;
      }
    }

    const targetCamY = sceneState === 'intro' ? 0.72 : 0;
    const targetDistMult = sceneState === 'intro' ? 1.32 : 1.0;
    st.cameraTargetY = THREE.MathUtils.lerp(st.cameraTargetY, targetCamY, 0.06);
    st.cameraDistMult = THREE.MathUtils.lerp(st.cameraDistMult, targetDistMult, 0.06);
    st.lightMix = THREE.MathUtils.lerp(st.lightMix, isLightTheme ? 1 : 0, 0.08);
    const targetConv = sceneState === 'channel' ? 1 : scrollStore.convergence;
    st.convergence = THREE.MathUtils.lerp(st.convergence, targetConv, Math.min(dt * 8.0, 1));
    if (st.convergence < 0.002 && targetConv === 0) st.convergence = 0;
    else if (st.convergence > 0.998 && targetConv === 1) st.convergence = 1;

    const dpr = gl.getPixelRatio();
    const widthPx = Math.max(1, size.width * dpr);
    const heightPx = Math.max(1, size.height * dpr);
    const aspect = size.width / Math.max(1, size.height);

    // Camera matrix: smooth Spring Choreography orbit in intro, steady centered view when scrolled
    const introCam = cameraAt(time, aspect, reducedMotion ? 0 : 1, st.cameraTargetY, st.cameraDistMult);
    const scrollDist = 5.4 * pullback(aspect);
    const scrollCam = lookAtOrigin(
      [0, 0, scrollDist],
      [0, 0, 0],
      aspect
    );

    const vpArr = material.uniforms.uViewProjection.value.elements;
    for (let i = 0; i < 16; i++) {
      vpArr[i] = introCam.viewProjection[i]! * (1 - st.mix) + scrollCam[i]! * st.mix;
    }

    const pointerRadius = Math.min(Math.max(Math.min(size.width, size.height) * 0.17, 56), 150);

    material.uniforms.uResolution.value.set(widthPx, heightPx);
    material.uniforms.uPixelRatio.value = dpr;
    material.uniforms.uPointer.value.set(ms.sprungX.get(), ms.sprungY.get());
    material.uniforms.uPointerVelocity.value.set(
      ms.sprungX.getVelocity() * aspect,
      ms.sprungY.getVelocity()
    );
    material.uniforms.uPointerStrength.value = ms.push.get() * (reducedMotion ? 0.4 : 1);
    material.uniforms.uPointerRadius.value = pointerRadius * dpr;
    material.uniforms.uTime.value = time;
    material.uniforms.uBaseShape.value = baseShape(time, segments);
    material.uniforms.uActiveCount.value = segments.length;
    material.uniforms.uLightTheme.value = st.lightMix;
    material.uniforms.uConvergence.value = st.convergence;

    const convFadeOut = 1 - THREE.MathUtils.smoothstep(st.convergence, 0.56, 0.90);
    const targetOpacity = sceneState === 'channel' ? 0 : convFadeOut;
    const opacityRate = targetOpacity < material.uniforms.uOpacity.value ? Math.min(dt * 7.5, 1) : Math.min(dt * 5.0, 1);
    let nextOpacity = THREE.MathUtils.lerp(material.uniforms.uOpacity.value, targetOpacity, opacityRate);
    if (nextOpacity < 0.008 && targetOpacity <= 0.008) nextOpacity = 0;
    else if (nextOpacity > 0.992 && targetOpacity >= 0.992) nextOpacity = 1;
    material.uniforms.uOpacity.value = nextOpacity;
    if (meshRef.current) {
      meshRef.current.visible = nextOpacity > 0.005;
    }
    material.uniforms.uStreak.value = reducedMotion ? 0 : 0.018 * (1 - 0.7 * st.lightMix);

    material.uniforms.uScrollMix.value = st.mix;
    material.uniforms.uScrollPrevShape.value = st.prevShape;
    material.uniforms.uScrollNextShape.value = st.nextShape;
    material.uniforms.uScrollElapsed.value = st.elapsed;
    material.uniforms.uScrollProgress.value = scrollStore.progress;
    material.uniforms.uScrollVelocity.value = scrollStore.velocity;
    material.uniforms.uActiveHub.value = activeHubIndex;

    const segMeta = material.uniforms.uSegMeta.value as THREE.Vector4[];
    const segTiming = material.uniforms.uSegTiming.value as THREE.Vector4[];
    for (let k = 0; k < MAX_ACTIVE; k++) {
      const seg = segments[k];
      if (seg) {
        const pat = PATTERNS[patternFor('auto', seg.index)];
        const origin = originsRef.current.get(seg.index) ?? [0, 0];
        let farthest = 0;
        for (const ox of [-1, 1]) {
          for (const oy of [-1, 1]) {
            farthest = Math.max(farthest, Math.hypot((ox - origin[0]) * aspect, oy - origin[1]));
          }
        }
        segMeta[k]!.set(seg.source, seg.target, pat.coord, pat.row);
        segTiming[k]!.set(seg.elapsed, origin[0], origin[1], 1 / Math.max(farthest, 1e-3));
      } else {
        segMeta[k]!.set(0, 0, 0, 0);
        segTiming[k]!.set(0, 0, 0, 0);
      }
    }

    const uBursts = material.uniforms.uBursts.value as THREE.Vector4[];
    for (let b = 0; b < MAX_BURSTS; b++) {
      const burst = bursts[b];
      if (burst) {
        uBursts[b]!.set(burst.origin[0], burst.origin[1], burst.age, burst.amplitude);
      } else {
        uBursts[b]!.set(0, 0, 0, 0);
      }
    }
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} frustumCulled={false} />;
};
