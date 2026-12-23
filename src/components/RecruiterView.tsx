import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, FileText, Mail, Phone, Printer } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { EXPERIENCE, PROFILE } from '../data/profile';
import { FLAGSHIP_PROJECTS } from '../data/projects';
import { SKILL_DOMAINS } from '../data/skills';
import { assetUrl } from '../utils/assets';

interface RecruiterViewProps {
  onExitRecruiterMode: () => void;
}

export function RecruiterView({ onExitRecruiterMode }: RecruiterViewProps) {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };
  return (
    <main className="min-h-screen bg-[#070709] pt-24 pb-20 text-white print-only-light">
      <div className="mx-auto max-w-4xl px-6">
        {/* Top Recruiter Controls */}
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#101014] px-5 py-3.5">
          <div className="font-mono text-xs text-[#e5e7eb]">
            RECRUITER EXECUTIVE MODE · CINEMATIC ANIMATIONS DISABLED
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-[#e5e7eb]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Executive Summary</span>
            </button>
            <button
              type="button"
              onClick={onExitRecruiterMode}
              className="rounded-full border border-white/25 px-4 py-1.5 text-xs text-white hover:border-white"
            >
              Return to Interactive Portfolio
            </button>
          </div>
        </div>

        {/* Identity Header */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-8 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {PROFILE.fullName}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-[#e5e7eb]">{PROFILE.identityLine}</p>
            <p className="mt-1 font-mono text-xs text-[#a8adb5]">
              {PROFILE.location} · {PROFILE.institution} ({PROFILE.department})
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1">
                <a
                  href={`mailto:${PROFILE.verifiedEmail}`}
                  className="inline-flex items-center gap-1.5 text-white hover:underline"
                >
                  <Mail className="h-3 w-3 text-[#a8adb5]" />
                  <span>{PROFILE.verifiedEmail}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopy(PROFILE.verifiedEmail, 'email')}
                  aria-label="Copy email address"
                  className="ml-1 text-[#a8adb5] hover:text-white"
                >
                  {copied === 'email' ? (
                    <Check className="h-3 w-3 text-emerald-300" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1">
                <a
                  href={`tel:${PROFILE.verifiedPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-white hover:underline"
                >
                  <Phone className="h-3 w-3 text-[#a8adb5]" />
                  <span>{PROFILE.verifiedPhone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopy(PROFILE.verifiedPhone, 'phone')}
                  aria-label="Copy phone number"
                  className="ml-1 text-[#a8adb5] hover:text-white"
                >
                  {copied === 'phone' ? (
                    <Check className="h-3 w-3 text-emerald-300" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </span>

              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="underline">
                GitHub ↗
              </a>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="underline">
                LinkedIn ↗
              </a>
              {PROFILE.hasVerifiedResume && (
                <>
                  <a
                    href={assetUrl(PROFILE.resumeFile)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-white underline"
                  >
                    <FileText className="h-3 w-3" />
                    <span>Open Résumé (PDF) ↗</span>
                  </a>
                  <a
                    href={assetUrl(PROFILE.resumeFile)}
                    download={PROFILE.resumeFile}
                    className="inline-flex items-center gap-1 text-[#e5e7eb] underline hover:text-white"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download PDF</span>
                  </a>
                </>
              )}
            </div>
          </div>

          <img
            src={assetUrl('assets/portraits/harish-portrait-800.webp')}
            alt="Harish Sai Krishnan S portrait"
            className="h-28 w-24 rounded-xl border border-white/15 bg-[#050505] object-cover object-top"
          />
        </div>

        {/* Summary */}
        <section className="border-b border-white/10 py-6">
          <h2 className="font-mono text-xs tracking-widest text-[#a8adb5] uppercase">Summary</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#e5e7eb]">{PROFILE.summary}</p>
        </section>

        {/* Experience */}
        <section className="border-b border-white/10 py-6">
          <h2 className="font-mono text-xs tracking-widest text-[#a8adb5] uppercase">Experience</h2>
          {EXPERIENCE.map((exp) => (
            <div key={exp.id} className="mt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-bold">{exp.company}</h3>
                <span className="font-mono text-xs text-[#a8adb5]">{exp.period}</span>
              </div>
              <p className="text-xs text-[#a8adb5]">
                {exp.role} · {exp.projectTitle}
              </p>
              <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm text-[#e5e7eb]">
                {exp.independentSoftwareScope.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Flagship Projects */}
        <section className="border-b border-white/10 py-6">
          <h2 className="font-mono text-xs tracking-widest text-[#a8adb5] uppercase">
            Selected Verified Projects
          </h2>
          <div className="mt-3 space-y-4">
            {FLAGSHIP_PROJECTS.map((p) => (
              <div key={p.id} className="rounded-xl border border-white/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold">
                    {p.title} {p.titleSerifWord ? `${p.titleSerifWord} ` : ''}—{' '}
                    <span className="font-normal text-[#a8adb5]">{p.subtitle}</span>
                  </h3>
                  <span className="font-mono text-[11px] text-[#a8adb5]">{p.status}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#e5e7eb]">{p.solution}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#a8adb5]">
                  <span>Stack: {p.technologies.slice(0, 6).join(', ')}</span>
                  {p.publicRepoUrl && (
                    <a
                      href={p.publicRepoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 text-white underline"
                    >
                      GitHub <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements & Education */}
        <section className="grid grid-cols-1 gap-6 border-b border-white/10 py-6 md:grid-cols-2">
          <div>
            <h2 className="font-mono text-xs tracking-widest text-[#a8adb5] uppercase">
              Verified Achievements
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs text-[#e5e7eb]">
              {ACHIEVEMENTS.map((a) => (
                <li key={a.id}>
                  <strong className="text-white">{a.title}</strong> ({a.date}) — {a.role}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-mono text-xs tracking-widest text-[#a8adb5] uppercase">
              Core Skills &amp; Education
            </h2>
            <p className="mt-3 text-xs text-[#e5e7eb]">
              <strong className="text-white">{PROFILE.institution}</strong> — B.E.,{' '}
              {PROFILE.department} (2025 – Present)
            </p>
            <div className="mt-3 space-y-1.5 text-xs text-[#a8adb5]">
              {SKILL_DOMAINS.map((d) => (
                <p key={d.id}>
                  <strong className="text-white">{d.label}:</strong>{' '}
                  {d.skills.map((s) => s.name).join(', ')}
                </p>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
