import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { EXPERIENCE, PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { SKILL_DOMAINS } from '../data/skills';

interface DeveloperTerminalModalProps {
  open: boolean;
  onClose: () => void;
}

const SAFE_COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'experience',
  'achievements',
  'github',
  'linkedin',
  'contact',
  'clear',
  'exit',
] as const;

export function runSafeTerminalCommand(raw: string): {
  lines: string[];
  action?: 'clear' | 'exit' | { navigate: string };
} {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return { lines: [] };

  switch (cmd) {
    case 'help':
      return {
        lines: [
          'Available safe navigation commands:',
          '  about         — Profile, institution & department',
          '  experience    — Internship at iSwiftPro Electronics & Min-Sakthi',
          '  projects      — Verified projects index',
          '  skills        — Technical capabilities matrix',
          '  achievements  — Hackathons & student leadership timeline',
          '  github        — Public GitHub URL',
          '  linkedin      — LinkedIn profile URL',
          '  contact       — Jump to contact section',
          '  clear         — Clear terminal buffer',
          '  exit          — Close developer terminal',
        ],
      };
    case 'about':
      return {
        lines: [
          `${PROFILE.fullName} | ${PROFILE.location}`,
          `${PROFILE.institution} — ${PROFILE.department}`,
          PROFILE.summary,
        ],
        action: { navigate: '#about' },
      };
    case 'experience':
      return {
        lines: [
          `${EXPERIENCE[0].company} (${EXPERIENCE[0].period})`,
          `Role: ${EXPERIENCE[0].role}`,
          `Flagship Platform: ${EXPERIENCE[0].projectTitle} (${EXPERIENCE[0].liveUrl})`,
        ],
        action: { navigate: '#experience' },
      };
    case 'projects':
      return {
        lines: PROJECTS.map(
          (p) => `${p.index}  ${p.title.padEnd(20, ' ')} [${p.status}] — ${p.category}`,
        ),
        action: { navigate: '#work' },
      };
    case 'skills':
      return {
        lines: SKILL_DOMAINS.map(
          (d) => `• ${d.label}: ${d.skills.map((s) => s.name).join(', ')}`,
        ),
        action: { navigate: '#capabilities' },
      };
    case 'achievements':
      return {
        lines: ACHIEVEMENTS.map((a) => `• ${a.title} (${a.date})`),
        action: { navigate: '#capabilities' },
      };
    case 'github':
      return { lines: [`GitHub: ${PROFILE.githubUrl}`] };
    case 'linkedin':
      return { lines: [`LinkedIn: ${PROFILE.linkedinUrl}`] };
    case 'contact':
      return {
        lines: [
          `Name:     ${PROFILE.fullName}`,
          `Email:    ${PROFILE.verifiedEmail}`,
          `Phone:    ${PROFILE.verifiedPhone}`,
          `Location: ${PROFILE.location}`,
          `GitHub:   ${PROFILE.githubUrl}`,
          `LinkedIn: ${PROFILE.linkedinUrl}`,
        ],
        action: { navigate: '#contact' },
      };
    case 'clear':
      return { lines: [], action: 'clear' };
    case 'exit':
      return { lines: ['Session closed.'], action: 'exit' };
    default:
      return {
        lines: [`Command not recognized: "${cmd}". Type "help" for available commands.`],
      };
  }
}

export function DeveloperTerminalModal({ open, onClose }: DeveloperTerminalModalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([
    'HARISH-PORTFOLIO INTERACTIVE CLI (SAFE NAVIGATION MODE)',
    'Type "help" or click any command chip below.',
  ]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const exec = (raw: string) => {
    const res = runSafeTerminalCommand(raw);
    if (res.action === 'clear') {
      setHistory(['Terminal cleared. Type "help" for commands.']);
    } else if (res.action === 'exit') {
      onClose();
    } else {
      setHistory((prev) => [...prev, `$ ${raw}`, ...res.lines]);
      if (res.action && typeof res.action === 'object' && res.action.navigate) {
        const el = document.querySelector(res.action.navigate);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cli-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex h-[78vh] max-h-[620px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#070709] font-mono shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-white">
            <TerminalIcon className="h-4 w-4 text-[#a8adb5]" />
            <span id="cli-title">harish@portfolio:~ (sandboxed navigator)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close developer terminal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clickable mobile-friendly command bar */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-black/50 px-5 py-2.5">
          {SAFE_COMMANDS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => exec(c)}
              className="rounded border border-white/15 px-2.5 py-0.5 text-[11px] text-[#e5e7eb] hover:border-white hover:bg-white hover:text-black"
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto px-5 py-4 text-xs leading-relaxed text-[#e5e7eb]">
          {history.map((line, i) => (
            <div key={i} className={line.startsWith('$') ? 'text-white font-semibold' : 'text-[#a8adb5]'}>
              {line}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            exec(input);
          }}
          className="flex items-center gap-2 border-t border-white/10 bg-black px-5 py-3"
        >
          <span className="text-xs text-white">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Developer terminal command input"
            placeholder="help"
            className="flex-1 bg-transparent text-xs text-white placeholder:text-[#a8adb5]/50 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded border border-white/20 px-3 py-1 text-[11px] text-white hover:bg-white hover:text-black"
          >
            ENTER
          </button>
        </form>
      </div>
    </div>
  );
}
