import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';
import type { ExploreSample } from '../../data/exploreSamples';

gsap.registerPlugin(ScrollTrigger);

const FOV_DEG = 45;
const SEGMENTS = 24;
const HALF_PI = Math.PI * 0.5;

const VERTEX_SHADER = /* glsl */ `
  uniform vec2 uCenter;
  uniform vec2 uSize;
  uniform vec2 uViewport;

  varying vec2 vUv;
  varying float vShade;

  void main() {
    vUv = uv;

    float flatX = uCenter.x + position.x * uSize.x;
    float flatY = uCenter.y + position.y * uSize.y;

    float hingeY = -uViewport.y * 0.12;
    float radius = max(120.0, uViewport.y * 0.18);
    float arcLen = ${HALF_PI.toFixed(6)} * radius;

    vec3 worldPos = vec3(flatX, flatY, 0.0);
    float shade = 1.0;

    if (flatY < hingeY) {
      float d = hingeY - flatY;
      if (d < arcLen) {
        float theta = d / radius;
        worldPos.y = hingeY - radius * sin(theta);
        worldPos.z = radius * (1.0 - cos(theta));
      } else {
        float extra = d - arcLen;
        worldPos.y = hingeY - radius;
        worldPos.z = radius + extra;
      }

      float fadeSpan = radius * 2.55;
      float t = clamp(d / fadeSpan, 0.0, 1.0);
      shade = mix(1.0, 0.04, smoothstep(0.06, 1.0, t));
    }

    vShade = shade;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uPlaneSize;
  uniform vec2 uTextureSize;
  uniform float uHover;

  varying vec2 vUv;
  varying float vShade;

  vec2 getCoverUv(vec2 uv, vec2 planeSize, vec2 texSize) {
    float planeAspect = planeSize.x / max(planeSize.y, 1.0);
    float texAspect = texSize.x / max(texSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (texAspect > planeAspect) {
      scale.x = planeAspect / texAspect;
    } else {
      scale.y = texAspect / planeAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 sampleUv = getCoverUv(vUv, uPlaneSize, uTextureSize);
    vec4 texColor = texture2D(uMap, sampleUv);

    float linearShade = pow(clamp(vShade, 0.0, 1.0), 2.2);
    float lift = mix(1.0, 1.09, uHover);
    vec3 finalRgb = texColor.rgb * linearShade * lift;
    float alpha = smoothstep(0.0, 0.14, vShade) * texColor.a;

    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

function createQueuedCardTexture(sample: ExploreSample): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle radial architectural tint from sample primary/accent color
    const accent = sample.palette[2] || sample.palette[1] || '#8058B0';
    const grad = ctx.createRadialGradient(320, 240, 40, 320, 380, 440);
    grad.addColorStop(0, `${accent}26`);
    grad.addColorStop(1, 'rgba(18, 18, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Crisp Swiss architectural hairlines
    ctx.strokeStyle = 'rgba(248, 241, 231, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
    ctx.beginPath();
    ctx.moveTo(24, 112);
    ctx.lineTo(canvas.width - 24, 112);
    ctx.moveTo(24, 640);
    ctx.lineTo(canvas.width - 24, 640);
    ctx.stroke();

    // Index code
    ctx.fillStyle = 'rgba(248, 241, 231, 0.55)';
    ctx.font = '600 18px monospace';
    ctx.fillText(sample.code, 48, 76);

    // Large architectural ordinal mark
    const num = sample.code.replace(/\D/g, '') || '00';
    ctx.fillStyle = 'rgba(248, 241, 231, 0.08)';
    ctx.font = '800 260px sans-serif';
    ctx.fillText(num, 38, 470);

    // Palette swatch strip
    sample.palette.forEach((hex, idx) => {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(64 + idx * 44, 704, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(248, 241, 231, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(248, 241, 231, 0.45)';
    ctx.font = '500 16px monospace';
    ctx.fillText('IN QUEUE', 475, 709);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

interface TrackedItem {
  sample: ExploreSample;
  cardEl: HTMLElement;
  mediaEl: HTMLElement;
  captionEl: HTMLElement | null;
  liveStageEl: HTMLElement | null;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  texture: THREE.Texture | null;
  targetHover: number;
  currentHover: number;
}

interface FloorGridStageProps {
  items: ExploreSample[];
  cardRefs: React.MutableRefObject<Map<string, HTMLElement>>;
  reducedMotion: boolean;
  onWebglStateChange: (active: boolean) => void;
}

export const FloorGridStage: React.FC<FloorGridStageProps> = ({
  items,
  cardRefs,
  reducedMotion,
  onWebglStateChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dirtyRef = useRef<boolean>(true);
  const trackedRef = useRef<TrackedItem[]>([]);

  // Trigger a redraw on every Lenis smooth-scroll frame
  useLenis(() => {
    dirtyRef.current = true;
    ScrollTrigger.update();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect reduced motion with Demo 11's GSAP fadeOnScroll fallback
      if (reducedMotion) {
      onWebglStateChange(false);
      const triggers: ScrollTrigger[] = [];
      const animations: gsap.core.Tween[] = [];

      items.forEach((sample) => {
        const cardEl = cardRefs.current.get(sample.slug);
        if (!cardEl) return;
        const captionEl = cardEl.querySelector<HTMLElement>('.floor-grid-caption');
        const liveStageEl = cardEl.querySelector<HTMLElement>('.floor-grid-live-stage');
        if (captionEl) {
          captionEl.style.opacity = '1';
          captionEl.style.transform = 'none';
        }
        if (liveStageEl) {
          liveStageEl.style.opacity = '1';
        }
        const tween = gsap.to(cardEl, {
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: cardEl,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
        animations.push(tween);
        if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
      });

      return () => {
        animations.forEach((t) => t.kill());
        triggers.forEach((st) => st.kill());
      };
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebglStateChange(false);
      return;
    }

    const isCompactViewport = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV_DEG, 1, 1, 10000);
    const segments = isCompactViewport ? 14 : SEGMENTS;
    const sharedGeo = new THREE.PlaneGeometry(1, 1, segments, segments);
    const loader = new THREE.TextureLoader();

    const syncCamera = (w: number, h: number) => {
      const safeH = Math.max(h, 1);
      const safeW = Math.max(w, 1);
      camera.aspect = safeW / safeH;
      camera.position.z = safeH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV_DEG / 2));
      camera.near = Math.max(0.1, camera.position.z / 10);
      camera.far = camera.position.z * 10;
      camera.updateProjectionMatrix();
      renderer.setSize(safeW, safeH, false);
    };

    syncCamera(window.innerWidth, window.innerHeight);

    const cleanups: Array<() => void> = [];
    const tracked: TrackedItem[] = [];
    let disposed = false;

    items.forEach((sample) => {
      const cardEl = cardRefs.current.get(sample.slug);
      if (!cardEl) return;
      const mediaEl = cardEl.querySelector<HTMLElement>('.floor-grid-media');
      if (!mediaEl) return;
      const captionEl = cardEl.querySelector<HTMLElement>('.floor-grid-caption');
      const liveStageEl = cardEl.querySelector<HTMLElement>('.floor-grid-live-stage');

      const placeholderTex = createQueuedCardTexture(sample);
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        uniforms: {
          uCenter: { value: new THREE.Vector2(0, 0) },
          uSize: { value: new THREE.Vector2(100, 100) },
          uViewport: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
          uMap: { value: placeholderTex },
          uPlaneSize: { value: new THREE.Vector2(100, 100) },
          uTextureSize: { value: new THREE.Vector2(640, 800) },
          uHover: { value: 0 },
        },
      });

      const mesh = new THREE.Mesh(sharedGeo, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const entry: TrackedItem = {
        sample,
        cardEl,
        mediaEl,
        captionEl,
        liveStageEl,
        mesh,
        texture: placeholderTex,
        targetHover: 0,
        currentHover: 0,
      };
      tracked.push(entry);

      if (sample.previewImage) {
        loader.load(
          sample.previewImage,
          (loadedTex) => {
            if (disposed) {
              loadedTex.dispose();
              return;
            }
            loadedTex.minFilter = THREE.LinearFilter;
            loadedTex.magFilter = THREE.LinearFilter;
            loadedTex.generateMipmaps = false;

            placeholderTex.dispose();
            entry.texture = loadedTex;
            material.uniforms.uMap.value = loadedTex;

            const img = loadedTex.image as { width?: number; height?: number } | undefined;
            if (img?.width && img?.height) {
              material.uniforms.uTextureSize.value.set(img.width, img.height);
            }
            dirtyRef.current = true;
          },
          undefined,
          () => {
            // Keep placeholder if an image fails unexpectedly
          }
        );
      }

      const onEnter = () => {
        entry.targetHover = 1;
        dirtyRef.current = true;
      };
      const onLeave = () => {
        entry.targetHover = 0;
        dirtyRef.current = true;
      };
      cardEl.addEventListener('pointerenter', onEnter);
      cardEl.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        cardEl.removeEventListener('pointerenter', onEnter);
        cardEl.removeEventListener('pointerleave', onLeave);
      });
    });

    trackedRef.current = tracked;
    onWebglStateChange(true);
    dirtyRef.current = true;

    let lastScrollY = -1;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;

    const placeAndRender = () => {
      if (disposed) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const sy = window.scrollY;

      if (w !== lastW || h !== lastH) {
        lastW = w;
        lastH = h;
        syncCamera(w, h);
        dirtyRef.current = true;
      }

      if (sy !== lastScrollY) {
        lastScrollY = sy;
        dirtyRef.current = true;
      }

      let hoverAnimating = false;
      for (const item of trackedRef.current) {
        const diff = item.targetHover - item.currentHover;
        if (Math.abs(diff) > 0.002) {
          item.currentHover += diff * 0.14;
          hoverAnimating = true;
          dirtyRef.current = true;
        } else if (item.currentHover !== item.targetHover) {
          item.currentHover = item.targetHover;
          dirtyRef.current = true;
        }
      }

      if (!dirtyRef.current && !hoverAnimating) return;
      dirtyRef.current = hoverAnimating;

      const hingeY = -h * 0.12;
      const captionRevealBottom = hingeY - 120;

      for (const item of trackedRef.current) {
        const rect = item.mediaEl.getBoundingClientRect();
        const centerX = rect.left + rect.width * 0.5 - w * 0.5;
        const centerY = h * 0.5 - rect.top - rect.height * 0.5;

        const u = item.mesh.material.uniforms;
        u.uCenter.value.set(centerX, centerY);
        u.uSize.value.set(rect.width, rect.height);
        u.uPlaneSize.value.set(rect.width, rect.height);
        u.uViewport.value.set(w, h);
        u.uHover.value = item.currentHover;

        item.mesh.renderOrder = Math.min(Math.round(centerY), 0);

        if (item.captionEl) {
          const bottomEdgeY = centerY - rect.height * 0.5;
          const standProgress = Math.max(
            0,
            Math.min(1, (bottomEdgeY - (captionRevealBottom - 160)) / 160)
          );
          item.captionEl.style.opacity = standProgress.toFixed(3);
          item.captionEl.style.transform = `translate3d(0, ${((1 - standProgress) * 14).toFixed(1)}px, 0)`;

          if (item.liveStageEl) {
            item.liveStageEl.style.opacity = bottomEdgeY >= hingeY - 40 ? '1' : '0';
          }
        }
      }

      renderer.render(scene, camera);
    };

    const onScroll = () => {
      dirtyRef.current = true;
    };
    const onResize = () => {
      dirtyRef.current = true;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    gsap.ticker.add(placeAndRender);
    placeAndRender();

    return () => {
      disposed = true;
      gsap.ticker.remove(placeAndRender);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      cleanups.forEach((fn) => fn());

      tracked.forEach((item) => {
        scene.remove(item.mesh);
        item.mesh.material.dispose();
        item.texture?.dispose();
      });
      sharedGeo.dispose();
      renderer.dispose();
      trackedRef.current = [];
      onWebglStateChange(false);
    };
  }, [items, cardRefs, reducedMotion, onWebglStateChange]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
    />
  );
};
