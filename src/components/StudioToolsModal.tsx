import { Suspense, lazy, useEffect } from 'react';
import { Cpu, Orbit, X } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import type { ProjectItem } from '../data/projects';
import { EngineeringLabSection } from '../sections/EngineeringLabSection';
import { GitHubActivitySection } from '../sections/GitHubActivitySection';
import { RoboticsSimulationSection } from '../sections/RoboticsSimulationSection';

const ProjectUniverseSection = lazy(() =>
  import('../sections/ProjectUniverseSection').then((m) => ({
    default: m.ProjectUniverseSection,
  })),
);

export type StudioToolTab = 'lab' | 'robotics' | 'universe' | 'github';

interface StudioToolsModalProps {
  activeTab: StudioToolTab | null;
  onSelectTab: (tab: StudioToolTab) => void;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
}

const TABS: { id: StudioToolTab; label: string }[] = [
  { id: 'lab', label: 'Engineering Lab' },
  { id: 'robotics', label: 'ROS 2 Simulation' },
  { id: 'universe', label: '3D Universe' },
  { id: 'github', label: 'GitHub Activity' },
];

export function StudioToolsModal({
  activeTab,
  onSelectTab,
  onClose,
  onSelectProject,
  reducedMotion,
}: StudioToolsModalProps) {
  useEffect(() => {
    if (!activeTab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive engineering studio tools"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#050505] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Tab Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0b0b0f] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 hidden font-mono text-[11px] tracking-widest text-[#a8adb5] uppercase sm:inline">
              STUDIO MODULES
            </span>
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                  activeTab === t.id
                    ? 'border-white bg-white font-semibold text-black'
                    : 'border-white/15 text-[#a8adb5] hover:border-white/40 hover:text-white'
                }`}
              >
                {t.id === 'lab' && <Cpu className="h-3.5 w-3.5" />}
                {t.id === 'universe' && <Orbit className="h-3.5 w-3.5" />}
                {t.id === 'github' && <GitHubIcon className="h-3.5 w-3.5" />}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close engineering studio tools"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Tool Content */}
        <div className="overflow-y-auto">
          {activeTab === 'lab' && <EngineeringLabSection />}
          {activeTab === 'robotics' && <RoboticsSimulationSection />}
          {activeTab === 'universe' && (
            <Suspense
              fallback={
                <div className="py-24 text-center font-mono text-xs text-[#a8adb5]">
                  Loading 3D Project Universe…
                </div>
              }
            >
              <ProjectUniverseSection
                onSelectProject={(project) => {
                  onClose();
                  onSelectProject(project);
                }}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          )}
          {activeTab === 'github' && <GitHubActivitySection />}
        </div>
      </div>
    </div>
  );
}
