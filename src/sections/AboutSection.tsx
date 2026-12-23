import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { EXPERIENCE, PROFILE } from '../data/profile';
import type { ProjectItem } from '../data/projects';
import { PROJECTS } from '../data/projects';

interface AboutSectionProps {
  onSelectProject: (p: ProjectItem) => void;
}

const STACK_A = [
  'TypeScript',
  'React',
  'Three.js',
  'Python',
  'C#',
  'Unity 6',
  'ARCore',
  'ROS 2',
  'Gazebo',
  'Node.js',
];

const STACK_B = [
  'ESP32-S3',
  'INMP441 I2S',
  'TinyML',
  'MQTT',
  'PostgreSQL',
  'MediaPipe',
  'ONNX Web',
  'SOLIDWORKS',
  'Linux / SSH',
  'Cloudflare',
];

export function AboutSection({ onSelectProject }: AboutSectionProps) {
  const bioRef = useRef<HTMLDivElement>(null);
  const [wordProgress, setWordProgress] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
      : 0.15,
  );

  const statement = PROFILE.aboutShort;
  const words = statement.split(' ');
  const exp = EXPERIENCE[0];
  const minSakthi = PROJECTS.find((p) => p.id === 'min-shakthi');

  // Reference-inspired scroll-scrubbed word illumination inside Intro card
  useEffect(() => {
    const el = bioRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.88 - rect.top) / (vh * 0.45);
      setWordProgress(Math.min(1, Math.max(0.15, p)));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-x-clip bg-[#050505] pt-24 pb-16 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Metallic Display Title */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              ABOUT ME
            </p>
            <h2
              id="about-heading"
              className="mt-3 font-display text-6xl leading-[0.9] font-extrabold tracking-tight sm:text-8xl lg:text-[7.5rem]"
            >
              <span className="text-metallic">Intro</span>
            </h2>
          </div>

          {/* Right Concise Statement + Experience Strip */}
          <div ref={bioRef} className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#0d0d10] p-7 sm:p-11">
              <p className="text-xl leading-[1.45] font-medium tracking-tight sm:text-3xl">
                {words.map((word, idx) => {
                  const threshold = (idx + 1) / words.length;
                  const lit = wordProgress >= threshold * 0.92;
                  return (
                    <span
                      key={`${word}-${idx}`}
                      className={`transition-colors duration-300 ${
                        lit ? 'text-white' : 'text-[#4b515c]'
                      }`}
                    >
                      {word}{' '}
                    </span>
                  );
                })}
              </p>

              <div
                id="experience"
                className="mt-8 flex flex-col justify-between gap-5 border-t border-white/10 pt-6 scroll-mt-24 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#a8adb5] uppercase">
                    CURRENT EXPERIENCE · {exp.period}
                  </p>
                  <p className="mt-1.5 text-base font-semibold text-white">
                    {exp.company} —{' '}
                    <span className="font-serif font-normal italic text-[#e5e7eb]">{exp.role}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#a8adb5]">{exp.shortLine}</p>
                </div>

                {minSakthi && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(minSakthi)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 font-mono text-xs text-white transition hover:border-white hover:bg-white hover:text-black"
                  >
                    <span>Inspect Min-Sakthi</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Clean Tech Stack Marquee */}
        <div className="mt-16 border-t border-white/10 pt-8 sm:mt-20">
          <p className="mb-5 font-mono text-[10px] tracking-[0.28em] text-[#a8adb5] uppercase">
            THE STACK
          </p>

          <div className="marquee-container relative space-y-2.5 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#050505] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#050505] to-transparent"
            />

            <div className="animate-marquee-slow flex w-max gap-3">
              {[...STACK_A, ...STACK_A].map((item, idx) => (
                <span
                  key={`a-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0d0d10] px-4 py-2 font-mono text-xs text-[#e5e7eb]"
                >
                  <span className="h-1 w-1 rounded-full bg-white/70" />
                  {item}
                </span>
              ))}
            </div>

            <div className="animate-marquee-reverse flex w-max gap-3">
              {[...STACK_B, ...STACK_B].map((item, idx) => (
                <span
                  key={`b-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#09090c] px-4 py-2 font-mono text-xs text-[#a8adb5]"
                >
                  <span className="h-1 w-1 rounded-full bg-[#a8adb5]/70" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
