import { useEffect, useState } from 'react';
import { Bot, Briefcase, Cpu, Download, FileText, Menu, Orbit, Sparkles, Terminal, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { assetUrl } from '../utils/assets';
import { GitHubIcon } from './BrandIcons';

export interface NavbarProps {
  visible: boolean;
  activeSection: string;
  scrollProgress: number;
  recruiterMode: boolean;
  onToggleRecruiterMode: () => void;
  onOpenTerminal: () => void;
  onOpenAskHarish: () => void;
  onOpenToolsModal: (tab: 'lab' | 'robotics' | 'universe' | 'github') => void;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  external?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'home', label: 'HOME', href: '#home' },
  { id: 'about', label: 'ABOUT', href: '#about' },
  { id: 'experience', label: 'EXPERIENCE', href: '#experience' },
  { id: 'work', label: 'WORK', href: '#work' },
  ...(PROFILE.hasVerifiedResume
    ? [{ id: 'resume', label: 'RESUME', href: assetUrl(PROFILE.resumeFile), external: true }]
    : []),
  { id: 'contact', label: 'CONTACT', href: '#contact' },
];

export function Navbar({
  visible,
  activeSection,
  scrollProgress,
  recruiterMode,
  onToggleRecruiterMode,
  onOpenTerminal,
  onOpenAskHarish,
  onOpenToolsModal,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#050505]/82 backdrop-blur-xl transition-all duration-700 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-10">
        <a
          href="#home"
          aria-label={PROFILE.fullName}
          className="font-display shrink-0 whitespace-nowrap text-xs font-extrabold tracking-[0.1em] text-white uppercase sm:text-sm"
        >
          <span className="xl:hidden">HARISH S.</span>
          <span className="hidden xl:inline">{PROFILE.fullName}</span>
        </a>

        {/* Clean 6-item Primary Navigation */}
        <div className="flex items-center gap-4 lg:gap-6">
          <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:flex xl:gap-6">
            {PRIMARY_NAV.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-[11px] font-medium tracking-[0.14em] uppercase transition xl:text-xs ${
                    active ? 'text-white' : 'text-[#a8adb5] hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px bg-white transition-transform duration-300 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Compact Secondary Studio Menu Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? 'Close studio menu' : 'Open studio menu'}
            aria-expanded={drawerOpen}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] text-[#e5e7eb] transition hover:border-white hover:text-white"
          >
            {drawerOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <div className="h-[1.5px] w-full bg-white/5">
        <div
          aria-hidden="true"
          className="h-full bg-gradient-to-r from-[#a8adb5] via-white to-[#e5e7eb] transition-[width] duration-75"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>

      {/* Compact Studio & Secondary Utility Drawer */}
      {drawerOpen && (
        <div className="border-t border-white/10 bg-[#08080b]/95 px-5 py-6 backdrop-blur-xl sm:px-10">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <nav aria-label="Mobile sections" className="flex flex-wrap items-center gap-4 lg:hidden">
              {PRIMARY_NAV.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  onClick={() => setDrawerOpen(false)}
                  className="font-mono text-xs tracking-[0.16em] text-white uppercase"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex flex-wrap items-center gap-2.5">
              {PROFILE.hasVerifiedResume && (
                <>
                  <a
                    href={assetUrl(PROFILE.resumeFile)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-black transition hover:bg-[#e5e7eb]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>View Résumé</span>
                  </a>
                  <a
                    href={assetUrl(PROFILE.resumeFile)}
                    download={PROFILE.resumeFile}
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 font-mono text-xs text-white transition hover:border-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>
                </>
              )}

              <span className="mr-1 font-mono text-[10px] tracking-[0.22em] text-[#a8adb5] uppercase">
                Studio Tools:
              </span>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenAskHarish();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-xs text-white transition hover:border-white hover:bg-white hover:text-black"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ask Harish</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenTerminal();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-xs text-white transition hover:border-white hover:bg-white hover:text-black"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>CLI</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenToolsModal('lab');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-xs text-[#e5e7eb] transition hover:border-white hover:text-white"
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>Engineering Lab</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenToolsModal('robotics');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-xs text-[#e5e7eb] transition hover:border-white hover:text-white"
              >
                <Bot className="h-3.5 w-3.5" />
                <span>Robotics Sim</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenToolsModal('universe');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-xs text-[#e5e7eb] transition hover:border-white hover:text-white"
              >
                <Orbit className="h-3.5 w-3.5" />
                <span>3D Universe</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenToolsModal('github');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-xs text-[#e5e7eb] transition hover:border-white hover:text-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>GitHub Sync</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onToggleRecruiterMode();
                }}
                aria-pressed={recruiterMode}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                  recruiterMode
                    ? 'border-white bg-white text-black'
                    : 'border-white/20 text-[#e5e7eb] hover:border-white hover:text-white'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>{recruiterMode ? 'Cinematic Mode' : 'Recruiter Mode'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
