import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowUpRight, List, Orbit } from 'lucide-react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/projects';

function LabelSprite({
  text,
  position,
  variant,
  onClick,
}: {
  text: string;
  position: [number, number, number];
  variant: 'cluster' | 'cluster-dim' | 'node' | 'selected';
  onClick?: () => void;
}) {
  const { texture, aspect } = useMemo(() => {
    if (typeof document === 'undefined') {
      return { texture: null as THREE.CanvasTexture | null, aspect: 3 };
    }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const label = variant === 'cluster' || variant === 'cluster-dim' ? text.toUpperCase() : text;
    const fontSize = variant === 'cluster' || variant === 'cluster-dim' ? 22 : 24;
    if (ctx) {
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const textW = Math.ceil(ctx.measureText(label).width);
      const padX = 28;
      const w = Math.max(96, textW + padX * 2);
      const h = 52;
      canvas.width = w;
      canvas.height = h;

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Pill backdrop
      ctx.beginPath();
      const r = h / 2;
      ctx.roundRect(2, 2, w - 4, h - 4, r);
      if (variant === 'selected') {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      } else if (variant === 'cluster-dim') {
        ctx.fillStyle = 'rgba(10,10,12,0.5)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(10,10,14,0.88)';
        ctx.fill();
        ctx.strokeStyle = variant === 'node' ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.fillStyle =
        variant === 'selected'
          ? '#050505'
          : variant === 'cluster-dim'
            ? 'rgba(168,173,181,0.4)'
            : variant === 'cluster'
              ? '#a8adb5'
              : '#ffffff';
      ctx.fillText(label, w / 2, h / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { texture: tex, aspect: canvas.width / Math.max(canvas.height, 1) };
  }, [text, variant]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;
  const hScale = variant === 'cluster' || variant === 'cluster-dim' ? 0.24 : 0.27;

  return (
    <sprite
      position={position}
      scale={[hScale * aspect, hScale, 1]}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

interface ProjectUniverseSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
}

const CLUSTERS: { category: ProjectCategory; pos: [number, number, number] }[] = [
  { category: 'Industrial IoT', pos: [-3.4, 1.4, 0.5] },
  { category: 'Spatial Computing', pos: [3.2, 1.6, -0.4] },
  { category: 'Embedded Systems', pos: [-2.8, -1.6, -0.8] },
  { category: 'Robotics', pos: [2.8, -1.5, 0.8] },
  { category: 'Artificial Intelligence', pos: [0, 2.2, 0.2] },
  { category: 'Software Engineering', pos: [0.1, -2.0, 0.4] },
  { category: 'Electronics', pos: [-0.2, 0.1, -2.4] },
  { category: 'Cloud Infrastructure', pos: [-4.2, -0.2, -1.4] },
];

class UniverseErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function UniverseScene({
  filterCategory,
  selectedId,
  onHoverOrSelect,
}: {
  filterCategory: 'All' | ProjectCategory;
  selectedId: string;
  onHoverOrSelect: (p: ProjectItem) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const clusterMap = useMemo(() => {
    const m = new Map<ProjectCategory, [number, number, number]>();
    CLUSTERS.forEach((c) => m.set(c.category, c.pos));
    return m;
  }, []);

  const nodes = useMemo(() => {
    return PROJECTS.map((proj, i) => {
      const anchor = clusterMap.get(proj.category) ?? [0, 0, 0];
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 0.85 + (i % 3) * 0.28;
      const pos: [number, number, number] = [
        anchor[0] + Math.cos(angle) * radius,
        anchor[1] + Math.sin(angle * 1.3) * 0.65,
        anchor[2] + Math.sin(angle) * radius,
      ];
      return { project: proj, pos, anchor };
    });
  }, [clusterMap]);

  useFrame((_, dt) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(dt, 0.05) * 0.06;
    }
  });

  return (
    <>
      <color attach="background" args={['#050505']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[6, 6, 6]} intensity={25} color="#ffffff" />
      <pointLight position={[-6, -4, -4]} intensity={14} color="#a8adb5" />

      <group ref={groupRef}>
        {/* Category Cluster Hubs */}
        {CLUSTERS.map((c) => {
          const dimmed = filterCategory !== 'All' && filterCategory !== c.category;
          return (
            <group key={c.category} position={c.pos}>
              <mesh>
                <octahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial
                  color={dimmed ? '#252525' : '#a8adb5'}
                  metalness={0.85}
                  roughness={0.25}
                />
              </mesh>
              <LabelSprite
                text={c.category}
                position={[0, 0.28, 0]}
                variant={dimmed ? 'cluster-dim' : 'cluster'}
              />
            </group>
          );
        })}

        {/* Project Nodes & Constellation Edges */}
        {nodes.map(({ project, pos, anchor }) => {
          const activeMatch =
            filterCategory === 'All' ||
            project.category === filterCategory ||
            project.clusters.includes(filterCategory);
          const isSelected = project.id === selectedId;

          return (
            <group key={project.id}>
              <Line
                points={[anchor, pos]}
                color={activeMatch ? '#6b7280' : '#1f2937'}
                lineWidth={activeMatch ? 1.2 : 0.5}
                transparent
                opacity={activeMatch ? 0.55 : 0.16}
              />

              <mesh
                position={pos}
                onClick={(e) => {
                  e.stopPropagation();
                  onHoverOrSelect(project);
                }}
              >
                <sphereGeometry args={[isSelected ? 0.24 : project.isFlagship ? 0.19 : 0.14, 20, 20]} />
                <meshStandardMaterial
                  color={isSelected ? '#ffffff' : activeMatch ? '#e5e7eb' : '#27272a'}
                  metalness={0.9}
                  roughness={0.18}
                  emissive={isSelected ? '#ffffff' : '#000000'}
                  emissiveIntensity={isSelected ? 0.25 : 0}
                />
              </mesh>

              {activeMatch && (
                <LabelSprite
                  text={project.title}
                  position={[pos[0], pos[1] + 0.34, pos[2]]}
                  variant={isSelected ? 'selected' : 'node'}
                  onClick={() => onHoverOrSelect(project)}
                />
              )}
            </group>
          );
        })}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom
        minDistance={4.8}
        maxDistance={13.5}
        autoRotate={false}
      />
    </>
  );
}

export function ProjectUniverseSection({
  onSelectProject,
  reducedMotion,
}: ProjectUniverseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'list'>(() =>
    reducedMotion ? 'list' : '3d',
  );
  const [filterCategory, setFilterCategory] = useState<'All' | ProjectCategory>('All');
  const [focusedProject, setFocusedProject] = useState<ProjectItem>(PROJECTS[0]);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const filteredList = useMemo(() => {
    if (filterCategory === 'All') return PROJECTS;
    return PROJECTS.filter(
      (p) => p.category === filterCategory || p.clusters.includes(filterCategory),
    );
  }, [filterCategory]);

  const AccessibleDirectory = (
    <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
      {filteredList.map((proj) => (
        <button
          key={proj.id}
          type="button"
          onClick={() => setFocusedProject(proj)}
          className={`rounded-xl border p-4 text-left transition ${
            focusedProject.id === proj.id
              ? 'border-white bg-white text-black'
              : 'border-white/12 bg-[#0b0b0e] text-white hover:border-white/35'
          }`}
        >
          <p className={`font-mono text-[10px] ${focusedProject.id === proj.id ? 'text-black/70' : 'text-[#a8adb5]'}`}>
            {proj.category} · {proj.status}
          </p>
          <p className="mt-1 font-display text-base font-bold">{proj.title}</p>
          <p className={`mt-1 line-clamp-2 text-xs ${focusedProject.id === proj.id ? 'text-black/80' : 'text-[#a8adb5]'}`}>
            {proj.subtitle}
          </p>
        </button>
      ))}
    </div>
  );

  return (
    <section
      id="universe"
      ref={sectionRef}
      aria-labelledby="universe-heading"
      className="relative border-t border-white/10 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              INTERACTIVE ECOSYSTEM
            </p>
            <h2
              id="universe-heading"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              3D Project{' '}
              <span className="font-serif font-normal italic text-[#e5e7eb]">Universe</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              aria-pressed={viewMode === '3d'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs transition ${
                viewMode === '3d'
                  ? 'border-white bg-white text-black'
                  : 'border-white/20 text-[#a8adb5] hover:text-white'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
              <span>3D Constellation</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs transition ${
                viewMode === 'list'
                  ? 'border-white bg-white text-black'
                  : 'border-white/20 text-[#a8adb5] hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Accessible Directory</span>
            </button>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCategory('All')}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
              filterCategory === 'All'
                ? 'border-white bg-white text-black'
                : 'border-white/15 text-[#a8adb5] hover:text-white'
            }`}
          >
            All Domains ({PROJECTS.length})
          </button>
          {CLUSTERS.map((c) => (
            <button
              key={c.category}
              type="button"
              onClick={() => setFilterCategory(c.category)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                filterCategory === c.category
                  ? 'border-white bg-white text-black'
                  : 'border-white/15 text-[#a8adb5] hover:text-white'
              }`}
            >
              {c.category}
            </button>
          ))}
        </div>

        {/* 3D Canvas + Selected Node Inspector */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="hairline-card overflow-hidden rounded-2xl bg-[#050505] lg:col-span-8">
            {viewMode === '3d' ? (
              <UniverseErrorBoundary fallback={AccessibleDirectory}>
                <div className="relative h-[440px] w-full bg-[#050505]">
                  <Canvas
                    frameloop={isVisible ? 'always' : 'demand'}
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 1.2, 8.6], fov: 46 }}
                    style={{ background: '#050505' }}
                    gl={{ alpha: false }}
                  >
                    <UniverseScene
                      filterCategory={filterCategory}
                      selectedId={focusedProject.id}
                      onHoverOrSelect={setFocusedProject}
                    />
                  </Canvas>
                </div>
                <div className="border-t border-white/10 bg-[#0b0b0e] px-5 py-2.5 font-mono text-[10px] text-[#a8adb5]">
                  Drag to orbit · Scroll to zoom · Click any node to inspect
                </div>
              </UniverseErrorBoundary>
            ) : (
              AccessibleDirectory
            )}
          </div>

          <div className="hairline-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#a8adb5]">
                <span>{focusedProject.category.toUpperCase()}</span>
                <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-white">
                  {focusedProject.status}
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-extrabold text-white">
                {focusedProject.title}
              </h3>
              <p className="mt-1 text-xs text-[#a8adb5]">{focusedProject.subtitle}</p>
              <p className="mt-4 text-sm leading-relaxed text-[#e5e7eb]/90">
                {focusedProject.solution}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {focusedProject.technologies.slice(0, 6).map((t) => (
                  <span
                    key={t}
                    className="rounded border border-white/12 px-2.5 py-0.5 font-mono text-[10px] text-[#a8adb5]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectProject(focusedProject)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold tracking-wider text-black uppercase transition hover:bg-[#e5e7eb]"
            >
              <span>Open Full Case Study</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
