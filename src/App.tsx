import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { AskHarishModal } from './components/AskHarishModal';
import { CustomCursor } from './components/CustomCursor';
import { DeveloperTerminalModal } from './components/DeveloperTerminalModal';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectCaseStudyModal } from './components/ProjectCaseStudyModal';
import { RecruiterView } from './components/RecruiterView';
import { StudioToolsModal, type StudioToolTab } from './components/StudioToolsModal';
import { PROJECTS, type ProjectItem } from './data/projects';
import { AboutSection } from './sections/AboutSection';
import { CapabilitiesMilestonesSection } from './sections/CapabilitiesMilestonesSection';
import { ContactSection } from './sections/ContactSection';
import { ProjectsSection } from './sections/ProjectsSection';

const INTRO_SESSION_KEY = 'harish_portfolio_intro_seen_v2';

export function App() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [introSettled, setIntroSettled] = useState(() => {
    if (typeof window === 'undefined') return true;
    try {
      return (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        sessionStorage.getItem(INTRO_SESSION_KEY) === '1'
      );
    } catch {
      return false;
    }
  });
  const [activeSection, setActiveSection] = useState('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(() => {
    if (typeof window === 'undefined') return null;
    const hash = window.location.hash;
    if (hash.startsWith('#project/')) {
      const slug = hash.replace('#project/', '');
      return PROJECTS.find((p) => p.slug === slug) ?? null;
    }
    return null;
  });
  const [toolsTab, setToolsTab] = useState<StudioToolTab | null>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [askHarishOpen, setAskHarishOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleIntroSettled = useCallback(() => {
    setIntroSettled(true);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (reducedMotion || recruiterMode) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion, recruiterMode]);

  useEffect(() => {
    if (recruiterMode) return;
    const ids = ['home', 'about', 'experience', 'work', 'capabilities', 'contact'];

    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0);

      const mid = window.scrollY + window.innerHeight * 0.35;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el) {
          const docTop = el.getBoundingClientRect().top + window.scrollY;
          if (docTop <= mid) {
            setActiveSection(ids[i] === 'capabilities' ? 'work' : ids[i]);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [recruiterMode]);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
    window.history.replaceState(null, '', `#project/${project.slug}`);
  }, []);

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
    if (window.location.hash.startsWith('#project/')) {
      window.history.replaceState(null, '', '#work');
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      <CustomCursor disabled={reducedMotion || recruiterMode} />

      <Navbar
        visible={introSettled || reducedMotion || recruiterMode}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        recruiterMode={recruiterMode}
        onToggleRecruiterMode={() => setRecruiterMode((r) => !r)}
        onOpenTerminal={() => setTerminalOpen(true)}
        onOpenAskHarish={() => setAskHarishOpen(true)}
        onOpenToolsModal={(tab) => setToolsTab(tab)}
      />

      {recruiterMode ? (
        <RecruiterView onExitRecruiterMode={() => setRecruiterMode(false)} />
      ) : (
        <main id="main-content" className="relative overflow-x-clip">
          <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-30" />

          <HeroSection
            introSettled={introSettled}
            onIntroSettled={handleIntroSettled}
            reducedMotion={reducedMotion}
            recruiterMode={recruiterMode}
          />

          <AboutSection onSelectProject={handleSelectProject} />
          <ProjectsSection onSelectProject={handleSelectProject} />
          <CapabilitiesMilestonesSection onOpenTool={(tab) => setToolsTab(tab)} />
          <ContactSection />
        </main>
      )}

      <StudioToolsModal
        activeTab={toolsTab}
        onSelectTab={(tab) => setToolsTab(tab)}
        onClose={() => setToolsTab(null)}
        onSelectProject={handleSelectProject}
        reducedMotion={reducedMotion}
      />

      <ProjectCaseStudyModal project={selectedProject} onClose={handleCloseProject} />
      <DeveloperTerminalModal open={terminalOpen} onClose={() => setTerminalOpen(false)} />
      <AskHarishModal open={askHarishOpen} onClose={() => setAskHarishOpen(false)} />
    </div>
  );
}

export default App;
