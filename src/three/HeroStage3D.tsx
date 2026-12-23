import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import displayFontData from './fonts/display_black.typeface.json';
import {
  MOSAIC_PARTICLE_FRAGMENT_SHADER,
  MOSAIC_PARTICLE_VERTEX_SHADER,
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
  PORTRAIT_DEPTH_PROXY_FRAGMENT_SHADER,
  PORTRAIT_DEPTH_PROXY_VERTEX_SHADER,
  SILVER_BEAM_FRAGMENT_SHADER,
  SILVER_BEAM_VERTEX_SHADER,
} from '../shaders/heroShaders';
import { assetUrl } from '../utils/assets';

export interface HeroStage3DProps {
  playIntro: boolean;
  settled: boolean;
  skipSignal: number;
  replaySignal: number;
  isVisible: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  onAssetsReady: () => void;
  onStageChange: (stage: number) => void;
  onIntroComplete: () => void;
}

interface GlyphSpec {
  char: string;
  geometry: TextGeometry;
  targetX: number;
  targetZ: number;
  scatterPos: [number, number, number];
  scatterRot: [number, number, number];
  partPos: [number, number, number];
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Procedural equirectangular studio chrome reflection map for realistic liquid silver reflections.
 */
function createChromeStudioEnvTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.0, '#ffffff');
  vGrad.addColorStop(0.32, '#ffffff');
  vGrad.addColorStop(0.47, '#d1d9e4');
  vGrad.addColorStop(0.51, '#313846');
  vGrad.addColorStop(0.57, '#8e98aa');
  vGrad.addColorStop(0.75, '#2b313d');
  vGrad.addColorStop(1.0, '#0c0e12');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Configures vertical brushed-chrome gradient modulation directly inside Three.js
 * MeshPhysicalMaterial so front faces capture bright #ffffff -> steel #3a4250 horizon reflections
 * while preserving genuine 3D bevels, extruded thickness, and PBR lighting.
 */
function attachChromeGradientShader(material: THREE.MeshPhysicalMaterial, glyphHalfH: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGlyphHalfH = { value: glyphHalfH };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying float vChromeLocalY;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vChromeLocalY = position.y;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uGlyphHalfH;
         varying float vChromeLocalY;`,
      )
      .replace(
        '#include <dithering_fragment>',
        `float normY = clamp((vChromeLocalY / max(uGlyphHalfH, 0.01)) * 0.5 + 0.5, 0.0, 1.0);
         vec3 chromeTop = vec3(1.0, 1.0, 1.0);
         vec3 chromeUpperMid = vec3(0.86, 0.89, 0.94);
         vec3 chromeHorizon = vec3(0.42, 0.47, 0.56);
         vec3 chromeBot = vec3(0.15, 0.18, 0.24);
         vec3 studioChrome = normY > 0.56
           ? mix(chromeUpperMid, chromeTop, smoothstep(0.56, 0.84, normY))
           : normY > 0.32
             ? mix(chromeHorizon, chromeUpperMid, smoothstep(0.32, 0.56, normY))
             : mix(chromeBot, chromeHorizon, smoothstep(0.02, 0.32, normY));
         gl_FragColor.rgb = mix(gl_FragColor.rgb, studioChrome * (0.76 + 0.48 * gl_FragColor.r), 0.86);
         #include <dithering_fragment>`,
      );
  };
  material.customProgramCacheKey = () => `harish-chrome-${glyphHalfH.toFixed(3)}`;
}

function buildWordGlyphs(
  word: string,
  font: Font,
  size: number,
  depth: number,
  bevelThickness: number,
  bevelSize: number,
  letterSpacing: number,
  seedOffset: number,
  interleaveArc = false,
): { glyphs: GlyphSpec[]; totalWidth: number; maxHalfH: number } {
  const rawGeos: { char: string; geo: TextGeometry; width: number }[] = [];
  let totalWidth = 0;
  let maxHalfH = size * 0.4;

  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const geo = new TextGeometry(ch, {
      font,
      size,
      depth,
      curveSegments: 10,
      bevelEnabled: true,
      bevelThickness,
      bevelSize,
      bevelOffset: 0,
      bevelSegments: 5,
    });
    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    const w = box.max.x - box.min.x;
    const h = box.max.y - box.min.y;
    maxHalfH = Math.max(maxHalfH, h * 0.5);
    geo.translate(-(box.min.x + w * 0.5), -(box.min.y + h * 0.5), -depth * 0.5);
    rawGeos.push({ char: ch, geo, width: w });
    totalWidth += w + (i < word.length - 1 ? letterSpacing : 0);
  }

  let cursorX = -totalWidth * 0.5;
  const mid = (rawGeos.length - 1) * 0.5;

  const glyphs: GlyphSpec[] = rawGeos.map((item, idx) => {
    const targetX = cursorX + item.width * 0.5;
    cursorX += item.width + letterSpacing;
    const s = seedOffset + idx * 1.73;
    const sign = idx % 2 === 0 ? 1 : -1;
    const normDist = Math.abs(idx - mid) / Math.max(mid, 1);
    const targetZ = interleaveArc ? -0.08 + normDist * 0.24 : 0;

    return {
      char: item.char,
      geometry: item.geo,
      targetX,
      targetZ,
      scatterPos: [
        targetX + Math.sin(s * 2.1) * 1.9,
        sign * (0.95 + Math.abs(Math.cos(s)) * 1.25),
        1.2 + (idx % 3) * 0.75,
      ],
      scatterRot: [
        sign * (0.65 + (idx % 2) * 0.4),
        (idx - mid) * 0.5,
        sign * 0.32,
      ],
      partPos: [
        targetX + (idx < word.length / 2 ? -2.3 : 2.3),
        0.3 + (idx % 2) * 0.22,
        -1.05,
      ],
    };
  });

  return { glyphs, totalWidth, maxHalfH };
}

/**
 * Generates pure monochrome black-and-white chiaroscuro pixel mosaic points from
 * harish-portrait.webp + harish-depth.png, matching reference media_1798043464837_9a199881.jpg
 * while keeping Harish's exact face, eyes, eyebrows, smile, shirt collar, tie, and shoulders recognizable.
 */
function buildChiaroscuroMosaicGeometry(
  portraitImg: HTMLImageElement,
  portraitW: number,
  portraitH: number,
  cols: number,
  rows: number,
  depthImg: HTMLImageElement,
  depthScale: number,
): THREE.BufferGeometry {
  const cColor = document.createElement('canvas');
  cColor.width = cols;
  cColor.height = rows;
  const ctxC = cColor.getContext('2d');

  const cDepth = document.createElement('canvas');
  cDepth.width = cols;
  cDepth.height = rows;
  const ctxD = cDepth.getContext('2d');

  if (!ctxC || !ctxD) return new THREE.BufferGeometry();

  ctxC.drawImage(portraitImg, 0, 0, cols, rows);
  ctxD.drawImage(depthImg, 0, 0, cols, rows);

  const imgData = ctxC.getImageData(0, 0, cols, rows).data;
  const depthData = ctxD.getImageData(0, 0, cols, rows).data;

  const lumaAt = (px: number, py: number) => {
    const cx = Math.min(cols - 1, Math.max(0, px));
    const cy = Math.min(rows - 1, Math.max(0, py));
    const ii = (cy * cols + cx) * 4;
    return (0.299 * imgData[ii] + 0.587 * imgData[ii + 1] + 0.114 * imgData[ii + 2]) / 255;
  };
  const alphaAt = (px: number, py: number) => {
    if (px < 0 || py < 0 || px >= cols || py >= rows) return 0;
    return imgData[(py * cols + px) * 4 + 3];
  };
  const hash2 = (px: number, py: number) => {
    const s = Math.sin(px * 127.1 + py * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const positions: number[] = [];
  const scatters: number[] = [];
  const tones: number[] = [];
  const phases: number[] = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const a = imgData[idx + 3];
      if (a < 55) continue;

      const r = imgData[idx] / 255;
      const g = imgData[idx + 1] / 255;
      const b = imgData[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const depth = depthData[idx] / 255;

      const uUvX = x / (cols - 1);
      const vUvY = 1.0 - y / (rows - 1);
      const rnd = hash2(x, y);

      // Dramatic side-key studio shading (upper-right studio illumination fading across shadow cheek)
      const sideLight = 0.34 + 0.88 * Math.min(1, Math.max(0, (uUvX - 0.20) / 0.56));

      // Local 5x5 contrast kernel so eyes, eyebrows, nostrils, lips, moustache & jawline cut crisply
      let sum = 0;
      let cnt = 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (alphaAt(x + dx, y + dy) > 100) {
            sum += lumaAt(x + dx, y + dy);
            cnt++;
          }
        }
      }
      const localAvg = cnt > 0 ? sum / cnt : lum;
      const detail = lum - localAvg;

      const upOne = alphaAt(x, y - 1) < 120;
      const isHair = vUvY > 0.65 && lum < 0.13;
      const isShirt = vUvY < 0.48 && lum > 0.46 && sat < 0.18;
      const isTieArea = vUvY < 0.44 && Math.abs(uUvX - 0.49) < 0.08 && lum < 0.14;
      const isSuit = vUvY < 0.48 && lum < 0.15 && !isTieArea;

      let tone: number;
      if (isHair) {
        tone =
          upOne && vUvY > 0.84 && rnd > 0.35
            ? 0.38 + rnd * 0.44
            : lum > 0.045 && rnd > 0.45
              ? lum * 2.1 * sideLight
              : 0;
      } else if (isShirt) {
        const baseShirt = Math.min(1, Math.max(0.24, (lum - 0.28) * 1.42));
        const mosaicVar = (rnd - 0.42) * 0.48;
        tone = Math.max(0.10, Math.min(1, baseShirt + mosaicVar));
        if (rnd < 0.07) tone = 0.08;
      } else if (isTieArea) {
        tone = vUvY > 0.30 && rnd > 0.72 ? 0.12 : 0.0;
      } else if (isSuit) {
        if (upOne) tone = 0.72 + rnd * 0.26;
        else tone = rnd > 0.28 ? 0.09 + rnd * 0.14 : 0.0;
      } else {
        const base = Math.max(0, Math.min(1, (lum - 0.12) / 0.38));
        const sculpted = Math.pow(base, 0.88) * sideLight + detail * 2.45;
        const tileJitter = (rnd - 0.48) * 0.34;
        tone = Math.max(0, Math.min(1, sculpted * 0.92 + tileJitter));
        if (tone < 0.14) tone = 0;
      }

      const vFade = Math.min(1, Math.max(0, vUvY / 0.12));
      tone *= vFade;
      if (tone < 0.04) continue;

      const wx = (uUvX - 0.5) * portraitW;
      const wy = (vUvY - 0.5) * portraitH;
      const wz = (depth - 0.16) * depthScale + 0.02;

      const sx = (seededUnit(x * 31.7 + y * 113.3 + 1) - 0.5) * 3.0;
      const sy = (seededUnit(x * 31.7 + y * 113.3 + 2) - 0.5) * 2.4;
      const sz = (seededUnit(x * 31.7 + y * 113.3 + 3) - 0.2) * 2.2;

      positions.push(wx, wy, wz);
      scatters.push(sx, sy, sz);
      tones.push(tone);
      phases.push(seededUnit(x * 31.7 + y * 113.3 + 4));
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('aScatter', new THREE.Float32BufferAttribute(scatters, 3));
  geo.setAttribute('aTone', new THREE.Float32BufferAttribute(tones, 1));
  geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
  return geo;
}

function CinematicScene({
  playIntro,
  settled,
  skipSignal,
  replaySignal,
  reducedMotion,
  isMobile,
  onAssetsReady,
  onStageChange,
  onIntroComplete,
}: Omit<HeroStage3DProps, 'isVisible'>) {
  const { viewport, size, gl } = useThree();
  const [loadedImgs, setLoadedImgs] = useState<{
    color: HTMLImageElement;
    depth: HTMLImageElement;
  } | null>(null);

  const chromeEnvTex = useMemo(() => createChromeStudioEnvTexture(), []);

  useEffect(() => {
    return () => {
      chromeEnvTex?.dispose();
    };
  }, [chromeEnvTex]);

  const font = useMemo(() => {
    const loader = new FontLoader();
    return loader.parse(displayFontData as never);
  }, []);

  const harishBuilt = useMemo(
    () => buildWordGlyphs('HARISH', font, 0.88, 0.28, 0.036, 0.022, 0.06, 1.0, false),
    [font],
  );
  const harishGlyphs = harishBuilt.glyphs;

  const portfolioBuilt = useMemo(
    () => buildWordGlyphs('PORTFOLIO', font, 0.94, 0.28, 0.038, 0.022, 0.03, 9.0, true),
    [font],
  );
  const portfolioGlyphs = portfolioBuilt.glyphs;

  const {
    harishScale,
    wordScale,
    portraitW,
    portraitH,
    portraitY,
    depthScale,
    portfolioSettleY,
    cols,
    tileSizePx,
  } = useMemo(() => {
    // Perspective depth compensation so PORTFOLIO stays centered with balanced margins (847px..1920px)
    const depthMag = 6.2 / (6.2 - 0.48);
    const targetPortfolioW = viewport.width * (isMobile ? 0.85 : 0.84);
    const pScale = Math.min(
      1.12,
      Math.max(0.18, targetPortfolioW / (portfolioBuilt.totalWidth * depthMag)),
    );

    const targetHarishW = viewport.width * (isMobile ? 0.76 : 0.66);
    const hScale = Math.min(1.18, Math.max(0.20, targetHarishW / harishBuilt.totalWidth));

    // Tall heroic suit-and-face framing so shoulders anchor underneath PORTFOLIO
    const maxPortraitH = viewport.height * (isMobile ? 0.62 : 0.96);
    const maxPortraitW = viewport.width * (isMobile ? 0.90 : 0.72);
    const aspect = 1070 / 1470;
    const h = Math.min(maxPortraitH, maxPortraitW / aspect);
    const w = h * aspect;

    // Exact pixel grid cell size computed in WebGL framebuffer pixels (CSS px * devicePixelRatio)
    const gridCols = isMobile ? 76 : 108;
    const pxPerWorld = size.width / Math.max(viewport.width, 0.01);
    const tilePx = ((w / gridCols) * pxPerWorld * gl.getPixelRatio()) * 0.90;

    return {
      harishScale: hScale,
      wordScale: pScale,
      portraitW: w,
      portraitH: h,
      portraitY: isMobile ? -viewport.height * 0.18 : -viewport.height * 0.025,
      depthScale: isMobile ? 0.22 : 0.36,
      portfolioSettleY: isMobile ? viewport.height * 0.25 : -viewport.height * 0.20,
      cols: gridCols,
      tileSizePx: Math.max(3.0, Math.min(22.0, tilePx)),
    };
  }, [
    viewport.width,
    viewport.height,
    size.width,
    gl,
    isMobile,
    harishBuilt.totalWidth,
    portfolioBuilt.totalWidth,
  ]);

  const starGeometry = useMemo(() => {
    const count = isMobile ? 220 : 580;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(i * 3 + 1) - 0.5) * 16;
      positions[i * 3 + 1] = (seededUnit(i * 3 + 2) - 0.5) * 10;
      positions[i * 3 + 2] = -4.8 + seededUnit(i * 3 + 3) * 5.2;
      scales[i] = 0.5 + seededUnit(i * 5 + 4) * 1.3;
      phases[i] = seededUnit(i * 7 + 5) * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [isMobile]);

  // Empty placeholder BufferGeometry so <points> stays mounted on Frame 0 before portrait loads
  const emptyMosaicGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -20], 3));
    geo.setAttribute('aScatter', new THREE.Float32BufferAttribute([0, 0, 0], 3));
    geo.setAttribute('aTone', new THREE.Float32BufferAttribute([0], 1));
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute([0], 1));
    return geo;
  }, []);

  const initialStarUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSpread: { value: 1 }, uScroll: { value: 0 } }),
    [],
  );
  const initialBeamUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uIntensity: { value: 0.0 } }),
    [],
  );
  const initialProxyUniforms = useMemo(
    () => ({
      uTexture: { value: null as THREE.Texture | null },
      uDepthMap: { value: null as THREE.Texture | null },
      uDepthScale: { value: depthScale },
      uScroll: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const initialMosaicUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGather: { value: 0 },
      uScroll: { value: 0 },
      uMouseWorld: { value: new THREE.Vector2(99, 99) },
      uMouseActive: { value: 0 },
      uTileSizePx: { value: tileSizePx },
      uPortraitOrigin: { value: new THREE.Vector2(0, portraitY) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const rootGroupRef = useRef<THREE.Group>(null);
  const dotMeshRef = useRef<THREE.Mesh>(null);
  const dotMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const harishGroupRef = useRef<THREE.Group>(null);
  const harishLetterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const harishMatRefs = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const portfolioGroupRef = useRef<THREE.Group>(null);
  const portfolioLetterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const portfolioMatRefs = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const proxyMeshRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const beamMatRef = useRef<THREE.ShaderMaterial>(null);
  const proxyMatRef = useRef<THREE.ShaderMaterial>(null);
  const mosaicMatRef = useRef<THREE.ShaderMaterial>(null);

  const pointerTarget = useRef({ x: 0, y: 0, active: 0 });
  const mouseTargetVecRef = useRef(new THREE.Vector2());
  const scrollNormRef = useRef(0);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const textureRef = useRef<THREE.Texture | null>(null);
  const depthTextureRef = useRef<THREE.Texture | null>(null);
  const portraitImgRef = useRef<HTMLImageElement | null>(null);
  const depthImgRef = useRef<HTMLImageElement | null>(null);
  const hasSignaledReady = useRef(false);
  const lastReplayRef = useRef(replaySignal);

  // Attach chrome studio gradient modulation onto 3D beveled metallic materials cleanly
  useEffect(() => {
    const hMats = harishMatRefs.current.filter(Boolean) as THREE.MeshPhysicalMaterial[];
    const pMats = portfolioMatRefs.current.filter(Boolean) as THREE.MeshPhysicalMaterial[];
    hMats.forEach((m) => {
      attachChromeGradientShader(m, harishBuilt.maxHalfH);
      m.needsUpdate = true;
    });
    pMats.forEach((m) => {
      attachChromeGradientShader(m, portfolioBuilt.maxHalfH);
      m.needsUpdate = true;
    });
  }, [harishBuilt.maxHalfH, portfolioBuilt.maxHalfH]);

  const mosaicGeo = useMemo(() => {
    if (!loadedImgs) return null;
    const rows = Math.round(cols * (1470 / 1070));
    return buildChiaroscuroMosaicGeometry(
      loadedImgs.color,
      portraitW,
      portraitH,
      cols,
      rows,
      loadedImgs.depth,
      depthScale,
    );
  }, [loadedImgs, portraitW, portraitH, cols, depthScale]);

  useEffect(() => {
    return () => {
      mosaicGeo?.dispose();
    };
  }, [mosaicGeo]);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    let readyCount = 0;

    const finishCheck = () => {
      readyCount++;
      if (readyCount >= 2 && active) {
        if (portraitImgRef.current && depthImgRef.current) {
          setLoadedImgs({
            color: portraitImgRef.current,
            depth: depthImgRef.current,
          });
        }
        if (!hasSignaledReady.current) {
          hasSignaledReady.current = true;
          onAssetsReady();
        }
      }
    };

    loader.load(
      assetUrl('assets/portraits/harish-portrait.webp'),
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        textureRef.current = tex;
        portraitImgRef.current = tex.image as HTMLImageElement;
        if (proxyMatRef.current) {
          proxyMatRef.current.uniforms.uTexture.value = tex;
          proxyMatRef.current.needsUpdate = true;
        }
        finishCheck();
      },
      undefined,
      finishCheck,
    );

    loader.load(
      assetUrl('assets/portraits/harish-depth.png'),
      (dTex) => {
        if (!active) {
          dTex.dispose();
          return;
        }
        dTex.minFilter = THREE.LinearFilter;
        dTex.magFilter = THREE.LinearFilter;
        depthTextureRef.current = dTex;
        depthImgRef.current = dTex.image as HTMLImageElement;
        if (proxyMatRef.current) {
          proxyMatRef.current.uniforms.uDepthMap.value = dTex;
          proxyMatRef.current.needsUpdate = true;
        }
        finishCheck();
      },
      undefined,
      finishCheck,
    );

    return () => {
      active = false;
      textureRef.current?.dispose();
      depthTextureRef.current?.dispose();
    };
  }, [onAssetsReady]);

  useEffect(() => {
    return () => {
      harishGlyphs.forEach((g) => g.geometry.dispose());
      portfolioGlyphs.forEach((g) => g.geometry.dispose());
      starGeometry.dispose();
      emptyMosaicGeo.dispose();
    };
  }, [harishGlyphs, portfolioGlyphs, starGeometry, emptyMosaicGeo]);

  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointerTarget.current.active = 1;
    };
    const handleLeave = () => {
      pointerTarget.current.active = 0;
    };
    const handleScroll = () => {
      const h = Math.max(window.innerHeight, 520);
      scrollNormRef.current = Math.min(1, Math.max(0, window.scrollY / (h * 0.78)));
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [reducedMotion]);

  useEffect(() => {
    tlRef.current?.kill();

    const hMeshes = harishLetterRefs.current.filter(Boolean) as THREE.Mesh[];
    const pMeshes = portfolioLetterRefs.current.filter(Boolean) as THREE.Mesh[];
    const hMats = harishMatRefs.current.filter(Boolean) as THREE.MeshPhysicalMaterial[];
    const pMats = portfolioMatRefs.current.filter(Boolean) as THREE.MeshPhysicalMaterial[];
    const hGroup = harishGroupRef.current;
    const pGroup = portfolioGroupRef.current;
    const proxyMesh = proxyMeshRef.current;
    const dotMesh = dotMeshRef.current;
    const dotMat = dotMatRef.current;
    const beamMat = beamMatRef.current;
    const mosaicMat = mosaicMatRef.current;

    if (
      !hGroup ||
      !pGroup ||
      !proxyMesh ||
      !dotMesh ||
      !dotMat ||
      hMats.length === 0 ||
      pMats.length === 0 ||
      !beamMat ||
      !mosaicMat
    ) {
      return;
    }

    const settleImmediate = () => {
      dotMesh.visible = false;
      dotMat.opacity = 0;
      beamMat.uniforms.uIntensity.value = 0.75;
      hMats.forEach((mat) => {
        mat.opacity = 0;
      });
      hGroup.visible = false;

      mosaicMat.uniforms.uGather.value = 1;
      proxyMesh.position.set(0, portraitY, 0.0);

      pMats.forEach((mat) => {
        mat.opacity = 1;
      });
      pGroup.visible = true;
      pGroup.position.set(0, portfolioSettleY, isMobile ? 0.15 : 0.34);
      pGroup.rotation.set(isMobile ? 0 : -0.02, 0, 0);
      pMeshes.forEach((m, i) => {
        const spec = portfolioGlyphs[i];
        m.position.set(spec.targetX, 0, isMobile ? 0 : spec.targetZ * 0.5);
        m.rotation.set(0, 0, 0);
        m.scale.setScalar(1);
      });

      onStageChange(5);
      onIntroComplete();
    };

    const isNewReplay = replaySignal !== lastReplayRef.current;
    lastReplayRef.current = replaySignal;

    if (!playIntro || reducedMotion || (settled && !isNewReplay)) {
      settleImmediate();
      return;
    }

    onStageChange(1);
    beamMat.uniforms.uIntensity.value = 0.0;
    dotMesh.visible = true;
    dotMesh.position.set(0, -0.45, 0.35);
    dotMesh.scale.setScalar(0.01);
    dotMat.opacity = 0;

    hMats.forEach((mat) => {
      mat.opacity = 0;
    });
    hGroup.visible = true;
    hGroup.position.set(0, 0.04, 0.45);
    hMeshes.forEach((m, i) => {
      const spec = harishGlyphs[i];
      if (i === 3) {
        m.position.set(0, 3.6, 0.15);
        m.rotation.set(0, 0, 0);
        m.scale.set(1, 2.2, 1);
      } else {
        m.position.set(...spec.scatterPos);
        m.rotation.set(...spec.scatterRot);
        m.scale.setScalar(0.7);
      }
    });

    mosaicMat.uniforms.uGather.value = 0;
    proxyMesh.position.set(0, portraitY, 0.0);

    pMats.forEach((mat) => {
      mat.opacity = 0;
    });
    pGroup.visible = false;
    pGroup.position.set(0, 0.05, 0.34);
    pGroup.rotation.set(0, 0, 0);
    pMeshes.forEach((m, i) => {
      const spec = portfolioGlyphs[i];
      m.position.set(spec.targetX, 0.14, spec.targetZ + 0.55);
      m.rotation.set(0.32, (i - 4) * 0.18, 0);
      m.scale.setScalar(1.06);
    });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        onStageChange(5);
        onIntroComplete();
      },
    });
    tlRef.current = tl;

    // Beat 1: Glowing dot + studio halo
    tl.to(dotMat, { opacity: 1, duration: 0.45 }, 0.1)
      .to(dotMesh.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 0.55, ease: 'back.out(1.7)' }, 0.1)
      .to(dotMesh.scale, { x: 0.92, y: 0.92, z: 0.92, duration: 0.35, yoyo: true, repeat: 1 }, 0.65)
      .to(beamMat.uniforms.uIntensity, { value: 0.85, duration: 0.8 }, 0.25);

    // Beat 2: Chrome "I" rebounds off dot; 3D HARISH springs & rotates into place
    tl.call(() => onStageChange(2), [], 1.05);
    const iStem = hMeshes[3];
    if (iStem) {
      tl.to(hMats[3], { opacity: 1, duration: 0.22 }, 1.02)
        .to(iStem.position, { y: -0.05, z: 0, duration: 0.48, ease: 'power2.in' }, 1.02)
        .to(iStem.scale, { x: 1, y: 1, z: 1, duration: 0.32, ease: 'power2.out' }, 1.38)
        .to(iStem.rotation, { z: -0.26, y: 0.3, duration: 0.22, ease: 'power2.out' }, 1.48)
        .to(
          iStem.position,
          { x: harishGlyphs[3].targetX, y: 0, z: 0, duration: 0.65, ease: 'elastic.out(1, 0.55)' },
          1.66,
        )
        .to(iStem.rotation, { x: 0, y: 0, z: 0, duration: 0.6, ease: 'elastic.out(1, 0.6)' }, 1.66);
    }

    hMeshes.forEach((m, i) => {
      if (i === 3) return;
      const spec = harishGlyphs[i];
      const stagger = 1.45 + i * 0.075;
      tl.to(hMats[i], { opacity: 1, duration: 0.35 }, stagger)
        .to(m.position, { x: spec.targetX, y: 0, z: 0, duration: 1.05, ease: 'elastic.out(0.95, 0.65)' }, stagger)
        .to(m.rotation, { x: 0, y: 0, z: 0, duration: 1.1, ease: 'power3.out' }, stagger)
        .to(m.scale, { x: 1, y: 1, z: 1, duration: 0.85 }, stagger);
    });

    tl.to(dotMesh.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45 }, 2.15)
      .to(dotMat, { opacity: 0, duration: 0.35 }, 2.2)
      .set(dotMesh, { visible: false }, 2.65);

    // Beat 3: HARISH parts into depth; center PORTFOLIO & B&W mosaic particle portrait emerge
    tl.call(() => onStageChange(3), [], 2.9);
    hMeshes.forEach((m, i) => {
      const spec = harishGlyphs[i];
      tl.to(
        m.position,
        { x: spec.partPos[0], y: spec.partPos[1], z: spec.partPos[2], duration: 0.85, ease: 'power2.inOut' },
        2.9,
      );
    });
    tl.to(hMats, { opacity: 0, duration: 0.6, ease: 'power2.in' }, 3.15)
      .set(hGroup, { visible: false }, 3.8);

    tl.call(() => onStageChange(4), [], 3.55);
    tl.set(pGroup, { visible: true }, 3.5)
      .to(pMats, { opacity: 1, duration: 0.45 }, 3.52);
    pMeshes.forEach((m, i) => {
      const spec = portfolioGlyphs[i];
      const st = 3.52 + i * 0.04;
      tl.to(m.position, { x: spec.targetX, y: 0, z: spec.targetZ, duration: 0.85, ease: 'expo.out' }, st)
        .to(m.rotation, { x: 0, y: 0, z: 0, duration: 0.9, ease: 'power3.out' }, st)
        .to(m.scale, { x: 1, y: 1, z: 1, duration: 0.75 }, st);
    });

    // ~11,000 B&W pixel mosaic tiles coalesce into Harish's portrait
    tl.to(mosaicMat.uniforms.uGather, { value: 1, duration: 2.25, ease: 'power3.out' }, 3.55);

    // Beat 4–5: PORTFOLIO glides to lower chest (desktop) or upper band (mobile)
    tl.call(() => onStageChange(5), [], 5.8);
    tl.to(
      pGroup.position,
      { y: portfolioSettleY, z: isMobile ? 0.15 : 0.34, duration: 1.15, ease: 'expo.inOut' },
      5.1,
    );
    pMeshes.forEach((m, i) => {
      const spec = portfolioGlyphs[i];
      tl.to(
        m.position,
        { z: isMobile ? 0 : spec.targetZ * 0.5, duration: 1.0, ease: 'power2.out' },
        5.15,
      );
    });
    tl.to(pGroup.rotation, { x: isMobile ? 0 : -0.02, duration: 1.0, ease: 'power2.out' }, 5.15)
      .to(beamMat.uniforms.uIntensity, { value: 0.75, duration: 0.9 }, 5.3);

    return () => {
      tl.kill();
    };
  }, [
    playIntro,
    settled,
    replaySignal,
    reducedMotion,
    isMobile,
    portraitY,
    portfolioSettleY,
    harishGlyphs,
    portfolioGlyphs,
    onStageChange,
    onIntroComplete,
  ]);

  useEffect(() => {
    if (skipSignal === 0) return;
    if (tlRef.current) tlRef.current.progress(1);
  }, [skipSignal]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scroll = scrollNormRef.current;

    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value += dt;
      starMatRef.current.uniforms.uScroll.value = scroll;
    }
    if (beamMatRef.current) beamMatRef.current.uniforms.uTime.value += dt;

    const mouseWorldX = pointerTarget.current.x * viewport.width * 0.5;
    const mouseWorldY = pointerTarget.current.y * viewport.height * 0.5;

    if (mosaicMatRef.current) {
      mosaicMatRef.current.uniforms.uTime.value += dt;
      mosaicMatRef.current.uniforms.uTileSizePx.value = tileSizePx;
      mosaicMatRef.current.uniforms.uPortraitOrigin.value.set(0, portraitY);
      mosaicMatRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        mosaicMatRef.current.uniforms.uScroll.value,
        scroll,
        dt * 7.5,
      );
      mouseTargetVecRef.current.set(mouseWorldX, mouseWorldY);
      mosaicMatRef.current.uniforms.uMouseWorld.value.lerp(
        mouseTargetVecRef.current,
        dt * 12.0,
      );
      mosaicMatRef.current.uniforms.uMouseActive.value = THREE.MathUtils.lerp(
        mosaicMatRef.current.uniforms.uMouseActive.value,
        pointerTarget.current.active,
        dt * 6.0,
      );
    }

    if (proxyMatRef.current) {
      proxyMatRef.current.uniforms.uDepthScale.value = depthScale;
      proxyMatRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        proxyMatRef.current.uniforms.uScroll.value,
        scroll,
        dt * 7.5,
      );
    }

    if (!reducedMotion && rootGroupRef.current) {
      const targetX = -pointerTarget.current.x * (isMobile ? 0.05 : 0.18);
      const targetY = -pointerTarget.current.y * (isMobile ? 0.03 : 0.10) - scroll * 0.16;
      const targetZ = scroll * 0.62;

      rootGroupRef.current.position.x = THREE.MathUtils.lerp(
        rootGroupRef.current.position.x,
        targetX,
        dt * 4.5,
      );
      rootGroupRef.current.position.y = THREE.MathUtils.lerp(
        rootGroupRef.current.position.y,
        targetY,
        dt * 4.5,
      );
      rootGroupRef.current.position.z = THREE.MathUtils.lerp(
        rootGroupRef.current.position.z,
        targetZ,
        dt * 4.5,
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        pointerTarget.current.x * (isMobile ? 0.01 : 0.038),
        dt * 4.5,
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        -pointerTarget.current.y * (isMobile ? 0.008 : 0.022),
        dt * 4.5,
      );
    }

    if (keyLightRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      keyLightRef.current.position.x = 2.4 + Math.sin(t * 0.45) * 1.0 + pointerTarget.current.x * 1.6;
    }
  });

  return (
    <>
      <color attach="background" args={['#040406']} />

      <ambientLight intensity={0.42} />
      <directionalLight
        ref={keyLightRef}
        position={[2.4, 3.8, 6.5]}
        intensity={2.2}
        color="#ffffff"
        castShadow
      />
      <directionalLight position={[-4.5, 2.2, 4.0]} intensity={1.5} color="#dbe3f0" />
      <spotLight position={[0, 4.8, -2.2]} angle={0.65} penumbra={1} intensity={2.6} color="#f8fafc" />

      {/* Crisp micro-starfield */}
      <points geometry={starGeometry}>
        <shaderMaterial
          ref={starMatRef}
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          uniforms={initialStarUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <group ref={rootGroupRef}>
        <mesh position={[0, portraitY * 0.4, -1.65]}>
          <planeGeometry args={[viewport.width * 1.4, viewport.height * 1.25]} />
          <shaderMaterial
            ref={beamMatRef}
            vertexShader={SILVER_BEAM_VERTEX_SHADER}
            fragmentShader={SILVER_BEAM_FRAGMENT_SHADER}
            uniforms={initialBeamUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Beat 1–2 Glowing Kinetic Dot */}
        <mesh ref={dotMeshRef} position={[0, -0.45, 0.35]}>
          <circleGeometry args={[0.19, 36]} />
          <meshBasicMaterial ref={dotMatRef} color="#f3f4f6" transparent opacity={0} />
        </mesh>

        {/* Obsidian 2.5D Depth Silhouette Occluder behind B&W pixel mosaic */}
        <mesh ref={proxyMeshRef} position={[0, portraitY, 0.0]} renderOrder={1}>
          <planeGeometry args={[portraitW, portraitH, 48, 64]} />
          <shaderMaterial
            ref={proxyMatRef}
            vertexShader={PORTRAIT_DEPTH_PROXY_VERTEX_SHADER}
            fragmentShader={PORTRAIT_DEPTH_PROXY_FRAGMENT_SHADER}
            uniforms={initialProxyUniforms}
            transparent
            depthTest
            depthWrite
          />
        </mesh>

        {/* Pure Black-and-White Chiaroscuro Pixel Mosaic Portrait (always mounted from Frame 0) */}
        <points geometry={mosaicGeo ?? emptyMosaicGeo} renderOrder={2}>
          <shaderMaterial
            ref={mosaicMatRef}
            vertexShader={MOSAIC_PARTICLE_VERTEX_SHADER}
            fragmentShader={MOSAIC_PARTICLE_FRAGMENT_SHADER}
            uniforms={initialMosaicUniforms}
            transparent
            depthWrite={false}
          />
        </points>

        {/* Extruded 3D Chrome HARISH Letters */}
        <group ref={harishGroupRef} scale={harishScale}>
          {harishGlyphs.map((glyph, i) => (
            <mesh
              key={`harish-${i}`}
              ref={(el) => {
                harishLetterRefs.current[i] = el;
              }}
              geometry={glyph.geometry}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial
                ref={(el) => {
                  harishMatRefs.current[i] = el;
                }}
                color="#ffffff"
                metalness={0.98}
                roughness={0.09}
                clearcoat={0.85}
                clearcoatRoughness={0.06}
                reflectivity={1}
                envMap={chromeEnvTex ?? undefined}
                envMapIntensity={1.65}
                transparent
                opacity={1}
              />
            </mesh>
          ))}
        </group>

        {/* Extruded 3D Chrome PORTFOLIO Letters */}
        <group ref={portfolioGroupRef} scale={wordScale}>
          {portfolioGlyphs.map((glyph, i) => (
            <mesh
              key={`portfolio-${i}`}
              ref={(el) => {
                portfolioLetterRefs.current[i] = el;
              }}
              geometry={glyph.geometry}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial
                ref={(el) => {
                  portfolioMatRefs.current[i] = el;
                }}
                color="#ffffff"
                metalness={0.98}
                roughness={0.09}
                clearcoat={0.85}
                clearcoatRoughness={0.06}
                reflectivity={1}
                envMap={chromeEnvTex ?? undefined}
                envMapIntensity={1.65}
                transparent
                opacity={1}
              />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

export function HeroStage3D(props: HeroStage3DProps) {
  const { isVisible, isMobile } = props;

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      frameloop={isVisible ? 'always' : 'demand'}
      resize={{ scroll: false, debounce: 0 }}
      camera={{ position: [0, 0.05, 6.2], fov: 40, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      style={{ background: '#040406' }}
      className="h-full w-full bg-[#040406]"
    >
      <CinematicScene {...props} />
    </Canvas>
  );
}
