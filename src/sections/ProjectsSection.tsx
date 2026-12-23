import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { GitHubIcon } from '../components/BrandIcons';
import { ARCHIVE_PROJECTS, FLAGSHIP_PROJECTS, type ProjectItem } from '../data/projects';
import { assetUrl } from '../utils/assets';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [showArchive, setShowArchive] = useState(false);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative overflow-x-clip border-t border-white/10 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 pb-16 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              SELECTED WORK
            </p>
            <h2
              id="work-heading"
              className="mt-3 font-display text-4xl leading-none font-extrabold tracking-tight sm:text-6xl"
            >
              <span className="text-metallic">SELECTED</span>{' '}
              <span className="font-serif font-normal italic text-[#e5e7eb]">work</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#a8adb5]">
            Engineered software, embedded intelligence, robotics, and spatial systems — select any
            project for full architecture and live demonstrations.
          </p>
        </div>

        {/* Full-Width Cinematic Editorial Showcases */}
        <div className="space-y-24 lg:space-y-36">
          {FLAGSHIP_PROJECTS.map((project, idx) => {
            const mediaLeft = idx % 2 === 0;
            const hasVisual = Boolean(
              project.image || project.id === 'vision-suite' || project.id === 'open-jarvis',
            );

            if (!hasVisual) {
              return (
                <article
                  key={project.id}
                  className="grid grid-cols-1 items-start gap-8 rounded-2xl border border-white/12 bg-[#09090c] p-7 sm:p-10 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-6">
                    <div className="flex items-center gap-3 font-mono text-xs text-[#a8adb5]">
                      <span>{project.index}</span>
                      <span>·</span>
                      <span>{project.category.toUpperCase()}</span>
                    </div>

                    <h3 className="mt-3 font-display text-[clamp(1.35rem,5.6vw,3rem)] leading-[0.98] font-extrabold tracking-tight text-white sm:text-5xl">
                      {project.title}{' '}
                      {project.titleSerifWord && (
                        <span className="font-serif font-normal italic text-[#e5e7eb]">
                          {project.titleSerifWord}
                        </span>
                      )}
                    </h3>

                    <p className="mt-2 font-mono text-xs text-[#a8adb5]">{project.subtitle}</p>
                    <p className="mt-5 text-base leading-relaxed text-[#e5e7eb] sm:text-lg">
                      {project.shortSentence}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between lg:col-span-6">
                    <ul className="space-y-2 text-xs text-[#a8adb5]">
                      {project.highlights.slice(0, 3).map((h) => (
                        <li key={h} className="flex items-center gap-2.5">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-white/70" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/12 px-3 py-1 font-mono text-[10px] text-[#a8adb5]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#ebe6dc] px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-white"
                      >
                        <span>Explore Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      {project.publicRepoUrl && (
                        <a
                          href={project.publicRepoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-white transition hover:border-white"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-white transition hover:border-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={project.id}
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
              >
                {/* Uncropped Dark Studio Visual Frame */}
                <div className={`${mediaLeft ? 'lg:order-1' : 'lg:order-2'} lg:col-span-6`}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    data-cursor="EXPLORE"
                    className="group relative block w-full overflow-hidden rounded-lg bg-[#0d0d10] text-left transition-transform duration-500 hover:-translate-y-1"
                  >
                    {project.image ? (
                      <>
                        <div
                          className={`relative ${
                            project.id === 'autonomous-robotics' ? 'aspect-[21/9]' : 'aspect-[16/10]'
                          } w-full overflow-hidden bg-[#0b0b0e]`}
                        >
                          <img
                            src={assetUrl(project.image)}
                            alt={`${project.title}${project.titleSerifWord ? ` ${project.titleSerifWord}` : ''} visual preview`}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-contain object-center transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        </div>
                        {project.id === 'autonomous-robotics' && (
                          <div className="border-t border-white/10 bg-[#0b0b0e] px-3.5 py-2 text-left font-mono text-[10px] text-[#a8adb5]">
                            Illustrative TurtleBot3 Gazebo &amp; RViz reference (MIT)
                          </div>
                        )}
                      </>
                    ) : project.id === 'vision-suite' ? (
                      /* Custom dark-studio Computer Vision & AR Wireframe preview for SENTIENCE & AIRSCRIBE */
                      <div className="relative flex min-h-[240px] w-full flex-col justify-between overflow-hidden bg-[#09090c] p-5 sm:aspect-[16/10] sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] text-[#a8adb5] uppercase">
                          <span>CLIENT-SIDE WASM · ZERO CLOUD</span>
                          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-white">
                            LIVE PAGES
                          </span>
                        </div>
                        <div className="my-4 grid grid-cols-1 gap-3 sm:my-auto sm:grid-cols-2 sm:gap-4 sm:py-3">
                          <div className="rounded-lg border border-white/12 bg-black/55 p-3.5 sm:p-4">
                            <p className="font-mono text-[10px] tracking-wider text-[#a8adb5] uppercase">
                              SENTIENCE
                            </p>
                            <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                              468 Face Mesh
                            </p>
                            <p className="mt-1 font-mono text-[11px] text-[#e5e7eb]/75">
                              FER+ ONNX · Attention
                            </p>
                          </div>
                          <div className="rounded-lg border border-white/12 bg-black/55 p-3.5 sm:p-4">
                            <p className="font-mono text-[10px] tracking-wider text-[#a8adb5] uppercase">
                              AIRSCRIBE
                            </p>
                            <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                              21-Joint Hand AR
                            </p>
                            <p className="mt-1 font-mono text-[11px] text-[#e5e7eb]/75">
                              1-Finger Draw · Open-Palm
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-[#a8adb5]">
                          <span>MediaPipe Vision WASM + ONNX Runtime Web</span>
                          <span className="shrink-0 text-white">Inspect →</span>
                        </div>
                      </div>
                    ) : (
                      /* Holographic Metallic Orb composition for Open JARVIS (In Development) */
                      <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden bg-[#0a0a0d] p-6 sm:p-8">
                        <div
                          aria-hidden="true"
                          className="aspect-square h-28 w-28 shrink-0 rounded-full border border-white/25 transition-transform duration-700 group-hover:scale-110 sm:h-40 sm:w-40"
                          style={{
                            background:
                              'radial-gradient(circle at 35% 32%, #ffffff 0%, #c8cdd6 28%, #2e323b 68%, #070709 100%)',
                            boxShadow: '0 0 70px rgba(229, 231, 235, 0.14)',
                          }}
                        />
                        <span className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.26em] text-[#a8adb5] uppercase">
                          <Sparkles className="h-3.5 w-3.5 text-white" />
                          <span>OPEN JARVIS · IN DEVELOPMENT</span>
                        </span>
                      </div>
                    )}
                  </button>
                </div>

                {/* Minimal High-Contrast Editorial Copy */}
                <div className={`${mediaLeft ? 'lg:order-2' : 'lg:order-1'} lg:col-span-6`}>
                  <span className="font-mono text-xs text-[#a8adb5]">{project.index}</span>

                  <h3 className="mt-3 font-display text-[clamp(1.35rem,5.6vw,3rem)] leading-[0.98] font-extrabold tracking-tight text-white sm:text-5xl">
                    {project.title}{' '}
                    {project.titleSerifWord && (
                      <span className="font-serif font-normal italic text-[#e5e7eb]">
                        {project.titleSerifWord}
                      </span>
                    )}
                  </h3>

                  <p className="mt-2 font-mono text-xs text-[#a8adb5]">{project.subtitle}</p>
                  <p className="mt-5 text-base leading-relaxed text-[#e5e7eb] sm:text-lg">
                    {project.shortSentence}
                  </p>

                  {/* Max 3 Concise Highlights */}
                  <ul className="mt-5 space-y-1.5 text-xs text-[#a8adb5]">
                    {project.highlights.slice(0, 3).map((h) => (
                      <li key={h} className="flex items-center gap-2.5">
                        <span className="h-1 w-1 shrink-0 rounded-full bg-white/70" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 4–5 Subtle Tech Tags */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/12 px-3 py-1 font-mono text-[10px] text-[#a8adb5]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Clean Actions */}
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#ebe6dc] px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-white"
                    >
                      <span>Explore Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {project.publicRepoUrl && (
                      <a
                        href={project.publicRepoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-white transition hover:border-white"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-white transition hover:border-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clean Expandable Additional Archive Trigger */}
        <div className="mt-24 border-t border-white/10 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-xs text-[#a8adb5]">
              MORE VERIFIED SYSTEMS &amp; PROTOTYPES ({ARCHIVE_PROJECTS.length})
            </p>
            <button
              type="button"
              onClick={() => setShowArchive((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-xs text-white transition hover:border-white"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{showArchive ? 'Hide Archive' : 'Browse Archive'}</span>
            </button>
          </div>

          {showArchive && (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ARCHIVE_PROJECTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProject(item)}
                  className="hairline-card flex flex-col justify-between rounded-xl p-5 text-left transition hover:border-white/35"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#a8adb5]">
                      <span>{item.index} · {item.category}</span>
                      <span>{item.status}</span>
                    </div>
                    <h4 className="mt-2 font-display text-lg font-bold text-white">{item.title}</h4>
                    <p className="mt-1 text-xs text-[#a8adb5]">{item.shortSentence}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] text-white">
                    Explore ↗
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
