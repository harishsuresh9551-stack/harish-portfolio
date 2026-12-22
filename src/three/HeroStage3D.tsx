import { useEffect, useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import helvetikerData from './fonts/helvetiker_bold.typeface.json';
import {
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
  PORTRAIT_25D_FRAGMENT_SHADER,
  PORTRAIT_25D_VERTEX_SHADER,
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
): { glyphs: GlyphSpec[]; totalWidth: number } {
  const rawGeos: { char: string; geo: TextGeometry; width: number }[] = [];
  let totalWidth = 0;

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
      bevelSegments: 4,
    });
    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    const w = box.max.x - box.min.x;
    const h = box.max.y - box.min.y;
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

    // Interleave outer vs center letters across Z-plane so outer frame passes in front
    // while center letters interact cleanly around the 2.5D portrait shoulders
    const targetZ = interleaveArc ? -0.14 + normDist * 0.58 : 0;

    return {
      char: item.char,
      geometry: item.geo,
      targetX,
      targetZ,
      scatterPos: [
        targetX + Math.sin(s * 2.1) * 2.2,
        sign * (1.1 + Math.abs(Math.cos(s)) * 1.35),
        1.4 + (idx % 3) * 0.85,
      ],
      scatterRot: [
        sign * (0.75 + (idx % 2) * 0.45),
        (idx - mid) * 0.55,
        sign * 0.35,
      ],
      // During Stage 3 reveal, HARISH parts left/right and drifts BEHIND the 2.5D portrait
      partPos: [
        targetX + (idx < word.length / 2 ? -2.2 : 2.2),
        0.35 + (idx % 2) * 0.25,
        -0.95,
      ],
    };
  });

  return { glyphs, totalWidth };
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
  const { viewport } = useThree();

  const font = useMemo(() => {
    const loader = new FontLoader();
    return loader.parse(helvetikerData as never);
  }, []);

  const harishBuilt = useMemo(
    () => buildWordGlyphs('HARISH', font, 0.88, 0.28, 0.045, 0.022, 0.14, 1.0, false),
    [font],
  );
  const harishGlyphs = harishBuilt.glyphs;

  const portfolioBuilt = useMemo(
    () => buildWordGlyphs('PORTFOLIO', font, 0.92, 0.26, 0.04, 0.02, 0.10, 9.0, true),
    [font],
  );
  const portfolioGlyphs = portfolioBuilt.glyphs;

  const { harishScale, wordScale, portraitW, portraitH, portraitY, portfolioSettleY } = useMemo(() => {
    const targetPortfolioW = viewport.width * (isMobile ? 0.82 : 0.80);
    const pScale = Math.min(1.06, Math.max(0.18, targetPortfolioW / portfolioBuilt.totalWidth));

    const targetHarishW = viewport.width * (isMobile ? 0.78 : 0.68);
    const hScale = Math.min(1.16, Math.max(0.20, targetHarishW / harishBuilt.totalWidth));

    const maxPortraitH = viewport.height * (isMobile ? 0.56 : 0.80);
    const maxPortraitW = viewport.width * (isMobile ? 0.78 : 0.54);
    const aspect = 1070 / 1470;
    const h = Math.min(maxPortraitH, maxPortraitW / aspect);
    const w = h * aspect;

    return {
      harishScale: hScale,
      wordScale: pScale,
      portraitW: w,
      portraitH: h,
      portraitY: isMobile ? viewport.height * 0.11 : viewport.height * 0.02,
      portfolioSettleY: isMobile ? -viewport.height * 0.06 : -viewport.height * 0.22,
    };
  }, [viewport.width, viewport.height, isMobile, harishBuilt.totalWidth, portfolioBuilt.totalWidth]);

  const particleGeometry = useMemo(() => {
    const count = isMobile ? 240 : 720;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(i * 3 + 1) - 0.5) * 16;
      positions[i * 3 + 1] = (seededUnit(i * 3 + 2) - 0.5) * 10;
      positions[i * 3 + 2] = -4.5 + seededUnit(i * 3 + 3) * 5.2;
      scales[i] = 0.55 + seededUnit(i * 5 + 4) * 1.75;
      phases[i] = seededUnit(i * 7 + 5) * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [isMobile]);

  const initialParticleUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSpread: { value: 1 } }),
    [],
  );
  const initialBeamUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uIntensity: { value: 0.0 } }),
    [],
  );
  const initialPortraitUniforms = useMemo(
    () => ({
      uTexture: { value: null as THREE.Texture | null },
      uDepthMap: { value: null as THREE.Texture | null },
      uDepthScale: { value: isMobile ? 0.24 : 0.38 },
      uReveal: { value: 0 },
      uParticleBlend: { value: 1 },
      uScroll: { value: 0 },
      uLightDir: { value: new THREE.Vector2(0.35, 0.3) },
      uTime: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const rootGroupRef = useRef<THREE.Group>(null);
  const harishGroupRef = useRef<THREE.Group>(null);
  const harishLetterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const harishMatRefs = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const portfolioGroupRef = useRef<THREE.Group>(null);
  const portfolioLetterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const portfolioMatRefs = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const portraitMeshRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const beamMatRef = useRef<THREE.ShaderMaterial>(null);
  const portraitMatRef = useRef<THREE.ShaderMaterial>(null);

  const pointerTarget = useRef({ x: 0, y: 0 });
  const scrollNormRef = useRef(0);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const textureRef = useRef<THREE.Texture | null>(null);
  const depthTextureRef = useRef<THREE.Texture | null>(null);
  const hasSignaledReady = useRef(false);
  const lastReplayRef = useRef(replaySignal);

  // Load portrait texture + anatomical 2.5D depth map once
  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    let loaded = 0;

    const finishCheck = () => {
      loaded++;
      if (loaded >= 2 && !hasSignaledReady.current) {
        hasSignaledReady.current = true;
        onAssetsReady();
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
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 4;
        textureRef.current = tex;
        if (portraitMatRef.current) {
          portraitMatRef.current.uniforms.uTexture.value = tex;
          portraitMatRef.current.needsUpdate = true;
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
        if (portraitMatRef.current) {
          portraitMatRef.current.uniforms.uDepthMap.value = dTex;
          portraitMatRef.current.needsUpdate = true;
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
      particleGeometry.dispose();
    };
  }, [harishGlyphs, portfolioGlyphs, particleGeometry]);

  // Smooth desktop pointer parallax & scroll-driven camera depth
  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const handleScroll = () => {
      const h = Math.max(window.innerHeight, 500);
      scrollNormRef.current = Math.min(1, Math.max(0, window.scrollY / (h * 0.9)));
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [reducedMotion]);

  // Master 5-stage GSAP choreography with real 3D Z-depth occlusion
  useEffect(() => {
    tlRef.current?.kill();

    const hMeshes = harishLetterRefs.current.filter(Boolean) as THREE.Mesh[];
    const pMeshes = portfolioLetterRefs.current.filter(Boolean) as THREE.Mesh[];
    const hMats = harishMatRefs.current.filter(Boolean) as THREE.MeshPhysicalMaterial[];
    const pMats = portfolioMatRefs.current.filter(Boolean) as THREE.MeshPhysicalMaterial[];
    const hGroup = harishGroupRef.current;
    const pGroup = portfolioGroupRef.current;
    const portraitMesh = portraitMeshRef.current;
    const beamMat = beamMatRef.current;
    const portraitMat = portraitMatRef.current;

    if (!hGroup || !pGroup || !portraitMesh || hMats.length === 0 || pMats.length === 0 || !beamMat || !portraitMat) {
      return;
    }

    const settleImmediate = () => {
      beamMat.uniforms.uIntensity.value = 0.85;
      hMats.forEach((mat) => {
        mat.opacity = 0;
      });
      hGroup.visible = false;

      portraitMat.uniforms.uReveal.value = 1;
      portraitMat.uniforms.uParticleBlend.value = 0;
      portraitMesh.position.set(0, portraitY, 0.0);

      pMats.forEach((mat) => {
        mat.opacity = 1;
      });
      pGroup.visible = true;
      pGroup.position.set(0, portfolioSettleY, 0.34);
      pGroup.rotation.set(-0.02, 0, 0);
      pMeshes.forEach((m, i) => {
        const spec = portfolioGlyphs[i];
        m.position.set(spec.targetX, 0, spec.targetZ * 0.45);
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
    hMats.forEach((mat) => {
      mat.opacity = 0;
    });
    hGroup.visible = true;
    hGroup.position.set(0, 0.14, 0.45);
    hMeshes.forEach((m, i) => {
      const spec = harishGlyphs[i];
      m.position.set(...spec.scatterPos);
      m.rotation.set(...spec.scatterRot);
      m.scale.setScalar(0.76);
    });

    portraitMat.uniforms.uReveal.value = 0;
    portraitMat.uniforms.uParticleBlend.value = 1;
    portraitMesh.position.set(0, portraitY, 0.0);

    pMats.forEach((mat) => {
      mat.opacity = 0;
    });
    pGroup.visible = false;
    pGroup.position.set(0, 0.06, 0.34);
    pGroup.rotation.set(0, 0, 0);
    pMeshes.forEach((m, i) => {
      const spec = portfolioGlyphs[i];
      m.position.set(spec.targetX, 0.18, spec.targetZ + 0.65);
      m.rotation.set(0.28, (i - 4) * 0.16, 0);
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

    // Stage 1 (0–1.0s): Silver light beam & particles awaken
    tl.to(beamMat.uniforms.uIntensity, { value: 0.96, duration: 0.95, ease: 'power2.inOut' }, 0.05);

    // Stage 2 (1.0–3.0s): 3D extruded chrome HARISH letters rotate & assemble
    tl.call(() => onStageChange(2), [], 1.0);
    tl.to(hMats, { opacity: 1, duration: 0.5 }, 1.0);
    hMeshes.forEach((m, i) => {
      const spec = harishGlyphs[i];
      const stagger = 1.0 + i * 0.075;
      tl.to(m.position, { x: spec.targetX, y: 0, z: 0, duration: 1.5, ease: 'expo.out' }, stagger);
      tl.to(m.rotation, { x: 0, y: 0, z: 0, duration: 1.6, ease: 'power3.out' }, stagger);
      tl.to(m.scale, { x: 1, y: 1, z: 1, duration: 1.3 }, stagger);
    });

    // Stage 3 (3.0–5.0s): 2.5D portrait emerges while HARISH parts behind his shoulders
    tl.call(() => onStageChange(3), [], 3.0);
    hMeshes.forEach((m, i) => {
      const spec = harishGlyphs[i];
      tl.to(
        m.position,
        { x: spec.partPos[0], y: spec.partPos[1], z: spec.partPos[2], duration: 1.2, ease: 'power2.inOut' },
        2.95,
      );
    });
    tl.to(hMats, { opacity: 0, duration: 0.85, ease: 'power2.inOut' }, 3.3);
    tl.set(hGroup, { visible: false }, 4.2);

    tl.to(portraitMat.uniforms.uReveal, { value: 1, duration: 1.75, ease: 'power2.out' }, 3.05);
    tl.to(portraitMat.uniforms.uParticleBlend, { value: 0, duration: 1.45, ease: 'power2.inOut' }, 3.6);

    // Stage 4 (4.9–6.0s): Depth-layered PORTFOLIO sweeps around & across lower suit torso
    tl.call(() => onStageChange(4), [], 4.9);
    tl.set(pGroup, { visible: true }, 4.9);
    tl.to(pMats, { opacity: 1, duration: 0.5 }, 4.92);
    pMeshes.forEach((m, i) => {
      const spec = portfolioGlyphs[i];
      const st = 4.92 + i * 0.045;
      tl.to(m.position, { x: spec.targetX, y: 0, z: spec.targetZ, duration: 0.95, ease: 'expo.out' }, st);
      tl.to(m.rotation, { x: 0, y: 0, z: 0, duration: 0.95, ease: 'power3.out' }, st);
      tl.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.85 }, st);
    });

    // Stage 5 (6.0–7.0s): PORTFOLIO settles smoothly downward to reveal Harish's face cleanly
    tl.call(() => onStageChange(5), [], 6.0);
    tl.to(
      pGroup.position,
      { y: portfolioSettleY, z: 0.34, duration: 0.95, ease: 'expo.inOut' },
      6.0,
    );
    pMeshes.forEach((m, i) => {
      const spec = portfolioGlyphs[i];
      tl.to(m.position, { z: spec.targetZ * 0.45, duration: 0.95, ease: 'power2.out' }, 6.0);
    });
    tl.to(pGroup.rotation, { x: -0.02, duration: 0.95, ease: 'power2.out' }, 6.0);
    tl.to(beamMat.uniforms.uIntensity, { value: 0.8, duration: 0.9 }, 6.0);

    return () => {
      tl.kill();
    };
  }, [
    playIntro,
    settled,
    replaySignal,
    reducedMotion,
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
    if (particleMatRef.current) particleMatRef.current.uniforms.uTime.value += dt;
    if (beamMatRef.current) beamMatRef.current.uniforms.uTime.value += dt;

    const scroll = scrollNormRef.current;

    if (portraitMatRef.current) {
      portraitMatRef.current.uniforms.uTime.value += dt;
      portraitMatRef.current.uniforms.uDepthScale.value = isMobile ? 0.24 : 0.38;
      portraitMatRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
        portraitMatRef.current.uniforms.uScroll.value,
        scroll,
        dt * 6,
      );
      portraitMatRef.current.uniforms.uLightDir.value.set(
        0.35 + pointerTarget.current.x * 0.75,
        0.3 + pointerTarget.current.y * 0.55,
      );
    }

    // Smooth 3D perspective depth parallax & scroll zoom via scene rig (respects responsive R3F resize)
    if (!reducedMotion && rootGroupRef.current) {
      const targetX = -pointerTarget.current.x * (isMobile ? 0.08 : 0.26);
      const targetY = -pointerTarget.current.y * (isMobile ? 0.05 : 0.14) - scroll * 0.24;
      const targetZ = scroll * 0.65;

      rootGroupRef.current.position.x = THREE.MathUtils.lerp(
        rootGroupRef.current.position.x,
        targetX,
        dt * 4.2,
      );
      rootGroupRef.current.position.y = THREE.MathUtils.lerp(
        rootGroupRef.current.position.y,
        targetY,
        dt * 4.2,
      );
      rootGroupRef.current.position.z = THREE.MathUtils.lerp(
        rootGroupRef.current.position.z,
        targetZ,
        dt * 4.2,
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        pointerTarget.current.x * (isMobile ? 0.015 : 0.048),
        dt * 4.2,
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        -pointerTarget.current.y * (isMobile ? 0.01 : 0.03),
        dt * 4.2,
      );
    }

    if (keyLightRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      keyLightRef.current.position.x = 2.4 + Math.sin(t * 0.45) * 1.1 + pointerTarget.current.x * 1.8;
    }
  });

  return (
    <>
      <color attach="background" args={['#050505']} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={9.2}
          color="#ffffff"
          position={[0, 3.2, 6.2]}
          scale={[18, 4.4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={5.4}
          color="#e5e7eb"
          position={[0, 0.4, 6.6]}
          scale={[18, 2.2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#6b7280"
          position={[0, -3.2, 6.0]}
          scale={[16, 2.6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#f3f4f6"
          position={[-6.5, 1.5, 3.5]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#cbd5e1"
          position={[6.5, 0.5, 3.5]}
          scale={[5, 5, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.45} />
      <directionalLight
        ref={keyLightRef}
        position={[2.4, 3.6, 6.8]}
        intensity={2.4}
        color="#ffffff"
        castShadow
      />
      <directionalLight position={[-4.5, 2.2, 4.0]} intensity={1.6} color="#e2e8f0" />
      <spotLight position={[0, 4.8, -2.2]} angle={0.65} penumbra={1} intensity={2.8} color="#f3f4f6" />

      <points geometry={particleGeometry}>
        <shaderMaterial
          ref={particleMatRef}
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          uniforms={initialParticleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <group ref={rootGroupRef}>
        <mesh position={[0, portraitY, -1.65]}>
          <planeGeometry args={[viewport.width * 1.4, viewport.height * 1.2]} />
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

        {/* Subdivided 2.5D Depth-Displaced Portrait Mesh with hardware Z-buffer depth */}
        <mesh ref={portraitMeshRef} position={[0, portraitY, 0.0]} renderOrder={1}>
          <planeGeometry args={[portraitW, portraitH, 96, 128]} />
          <shaderMaterial
            ref={portraitMatRef}
            vertexShader={PORTRAIT_25D_VERTEX_SHADER}
            fragmentShader={PORTRAIT_25D_FRAGMENT_SHADER}
            uniforms={initialPortraitUniforms}
            transparent={false}
            depthTest
            depthWrite
          />
        </mesh>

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
                color="#f8fafc"
                metalness={0.92}
                roughness={0.11}
                clearcoat={0.78}
                clearcoatRoughness={0.09}
                reflectivity={1}
                envMapIntensity={2.65}
                transparent
                opacity={1}
              />
            </mesh>
          ))}
        </group>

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
                color="#f8fafc"
                metalness={0.92}
                roughness={0.11}
                clearcoat={0.78}
                clearcoatRoughness={0.09}
                reflectivity={1}
                envMapIntensity={2.65}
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
        toneMappingExposure: 1.12,
      }}
      style={{ background: '#050505' }}
      className="h-full w-full bg-[#050505]"
    >
      <CinematicScene {...props} />
    </Canvas>
  );
}
