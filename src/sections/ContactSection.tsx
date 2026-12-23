import { useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';
import { PROFILE } from '../data/profile';
import { assetUrl } from '../utils/assets';

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const copyText = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  const telHref = `tel:${PROFILE.verifiedPhone.replace(/\s+/g, '')}`;

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] pt-24 pb-10 sm:pt-32"
    >
      {/* Subtle monochrome swirling studio light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 25% 42%, rgba(229, 231, 235, 0.06) 0%, transparent 55%), radial-gradient(ellipse at 78% 68%, rgba(168, 173, 181, 0.05) 0%, transparent 52%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial CTA */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-[#e5e7eb] uppercase">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>AVAILABLE FOR WORK</span>
            </div>

            <h2
              id="contact-heading"
              className="mt-6 font-display text-3xl leading-[1.02] font-extrabold tracking-tight text-white sm:text-5xl"
            >
              <span className="text-metallic">LET&apos;S BUILD SOMETHING</span>{' '}
              <span className="block font-serif font-normal italic text-[#e5e7eb]">
                that matters.
              </span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#a8adb5]">
              Open for engineering internships, full-stack systems, embedded AI, and robotics
              collaborations in Chennai or remote.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${PROFILE.verifiedEmail}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#ebe6dc] px-6 py-3 text-xs font-semibold text-black transition hover:bg-white"
              >
                <Mail className="h-4 w-4" />
                <span>Send an email</span>
              </a>

              <a
                href={telHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0a0a0c] px-6 py-3 text-xs font-medium text-white transition hover:border-white"
              >
                <Phone className="h-4 w-4" />
                <span>{PROFILE.verifiedPhone}</span>
              </a>
            </div>
          </div>

          {/* Right Minimal Contact Card */}
          <div className="lg:col-span-6">
            <div className="hairline-card divide-y divide-white/10 rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:flex-nowrap sm:px-7">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#a8adb5] uppercase">
                    EMAIL
                  </p>
                  <a
                    href={`mailto:${PROFILE.verifiedEmail}`}
                    className="mt-1 block break-all text-[13px] font-medium text-white hover:underline sm:break-normal sm:text-base"
                  >
                    {PROFILE.verifiedEmail}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(PROFILE.verifiedEmail, 'email')}
                  aria-label="Copy email address"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] text-[#e5e7eb] transition hover:border-white hover:text-white"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 p-5 sm:px-7">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#a8adb5] uppercase">
                    PHONE
                  </p>
                  <a
                    href={telHref}
                    className="mt-1 block font-mono text-sm font-medium text-white hover:underline sm:text-base"
                  >
                    {PROFILE.verifiedPhone}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => void copyText(PROFILE.verifiedPhone, 'phone')}
                  aria-label="Copy phone number"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] text-[#e5e7eb] transition hover:border-white hover:text-white"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 sm:px-7">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#a8adb5] uppercase">
                  BASED IN
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-white sm:text-base">
                  <MapPin className="h-4 w-4 text-[#a8adb5]" />
                  {PROFILE.location}
                </p>
              </div>

              <div className="flex items-center justify-between p-5 sm:px-7">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#a8adb5] uppercase">
                  ELSEWHERE
                </p>
                <div className="flex items-center gap-2.5">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub profile"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition hover:border-white hover:bg-white hover:text-black"
                  >
                    <GitHubIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn profile"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition hover:border-white hover:bg-white hover:text-black"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Single-Line Footer */}
        <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 font-mono text-[11px] text-[#a8adb5]">
          <p>© 2026 {PROFILE.fullName}. All rights reserved.</p>
          <div className="flex flex-wrap gap-6">
            <a href="#home" className="hover:text-white">
              Home
            </a>
            <a href="#about" className="hover:text-white">
              About
            </a>
            <a href="#experience" className="hover:text-white">
              Experience
            </a>
            <a href="#work" className="hover:text-white">
              Work
            </a>
            {PROFILE.hasVerifiedResume && (
              <a
                href={assetUrl(PROFILE.resumeFile)}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Resume ↗
              </a>
            )}
            <a href="#contact" className="hover:text-white">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
