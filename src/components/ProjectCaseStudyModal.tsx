import { useEffect } from 'react';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { assetUrl } from '../utils/assets';
import { ApexNovaVoiceLab } from './ApexNovaVoiceLab';
import { GitHubIcon } from './BrandIcons';
import { MinSakthiTelemetryDemo } from './MinSakthiTelemetryDemo';
import { OpenJarvisShowcase } from './OpenJarvisShowcase';
import { RoboticsSimulationSection } from '../sections/RoboticsSimulationSection';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectCaseStudyModal({ project, onClose }: ProjectCaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0a0a0d] p-6 shadow-2xl sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#a8adb5]">
              <span className="text-white">{project.index}</span>
              <span>·</span>
              <span>{project.category.toUpperCase()}</span>
              <span>·</span>
              <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-white">
                {project.status}
              </span>
            </div>
            <h2
              id="case-study-title"
              className="mt-2 font-display text-[clamp(1.25rem,5.2vw,1.875rem)] font-extrabold text-white sm:text-3xl"
            >
              {project.title}{' '}
              {project.titleSerifWord && (
                <span className="font-serif font-normal italic text-[#e5e7eb]">
                  {project.titleSerifWord}
                </span>
              )}
            </h2>
            <p className="mt-1 text-sm text-[#a8adb5]">{project.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project case study"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Full Uncropped Media Gallery */}
        {project.gallery && project.gallery.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {project.gallery.map((g) => (
              <figure key={g.src} className="overflow-hidden rounded-xl border border-white/12 bg-black">
                <img
                  src={assetUrl(g.src)}
                  alt={g.caption}
                  className="aspect-[16/10] w-full object-contain bg-[#070709]"
                />
                <figcaption className="border-t border-white/10 px-3.5 py-2 font-mono text-[11px] text-[#a8adb5]">
                  {g.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        {/* Detailed Problem, Solution, Architecture & Contribution */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-black/50 p-5">
            <h3 className="font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase">
              Problem Statement
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#e5e7eb]">{project.problem}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/50 p-5">
            <h3 className="font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase">
              Engineered Solution
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#e5e7eb]">{project.solution}</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-white/10 bg-black/50 p-5">
          <h3 className="font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase">
            Technical Architecture &amp; Personal Contribution
          </h3>
          <p className="mt-2 font-mono text-xs leading-relaxed text-white">{project.architecture}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#e5e7eb]">{project.contribution}</p>
        </div>

        {/* Embedded Interactive Simulation for Flagships */}
        {project.interactiveDemo === 'min-shakthi' && (
          <div className="mt-6">
            <MinSakthiTelemetryDemo />
          </div>
        )}

        {project.interactiveDemo === 'apex-nova' && (
          <div className="mt-6">
            <ApexNovaVoiceLab />
          </div>
        )}

        {project.interactiveDemo === 'robotics' && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            <RoboticsSimulationSection />
          </div>
        )}

        {project.interactiveDemo === 'open-jarvis' && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            <OpenJarvisShowcase />
          </div>
        )}

        <div className="mt-6">
          <h3 className="font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase">
            Verified Highlights &amp; Stack
          </h3>
          <ul className="mt-3 space-y-2">
            {project.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-sm text-[#e5e7eb]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] text-[#e5e7eb]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#a8adb5]">
            <ShieldCheck className="h-4 w-4 text-white" />
            <span>{project.verificationBasis}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            {project.publicRepoUrl && (
              <a
                href={project.publicRepoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-medium text-white hover:border-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>Public Repository</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-[#e5e7eb]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Live Deploy</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
