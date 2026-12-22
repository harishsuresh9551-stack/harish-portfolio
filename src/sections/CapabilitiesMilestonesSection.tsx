import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface CapabilityRow {
  num: string;
  title: string;
  summary: string;
  bullets: string[];
  actionLabel?: string;
  actionType?: 'lab' | 'robotics' | 'universe' | 'github';
}

const ROWS: CapabilityRow[] = [
  {
    num: '01',
    title: 'INDUSTRIAL IOT & FULL-STACK SYSTEMS',
    summary:
      'Engineering Intern at iSwiftPro Electronics (Oct 2026 – Present), owning the Min-Sakthi 5-channel MQTT/PostgreSQL energy platform and SSH cloud migration.',
    bullets: [
      'React, TypeScript, Node.js, Socket.IO, MQTT & PostgreSQL',
      'Vercel launch → SSH/PuTTY remote company server administration',
      'Collaborative ESP32 voltage & current measurement validation',
    ],
    actionLabel: 'Inspect Hardware Lab',
    actionType: 'lab',
  },
  {
    num: '02',
    title: 'AUTONOMOUS ROBOTICS & ROS 2',
    summary:
      '2nd Prize (₹10,000) at HACKTRONICS with Team Lightning McQueen for a 3D LiDAR shelter damage inspection system & ROS 2 Nav2 TurtleBot3 simulation.',
    bullets: [
      'ROS 2 (rclpy), Nav2 BasicNavigator, Gazebo SDF & RViz',
      '3D LiDAR point-cloud scanning & structural damage workflow',
      'AEROGRASP X1 C# / PowerShell SOLIDWORKS CAD automation',
    ],
    actionLabel: 'Launch ROS 2 Simulator',
    actionType: 'robotics',
  },
  {
    num: '03',
    title: 'EMBEDDED AI & EDGE VOICE',
    summary:
      'Team APEX NOVA (SIH26172) ESP32-S3 + INMP441 TinyML wake-word prototype and Open JARVIS modular I2S voice R&D.',
    bullets: [
      'ESP32-S3, INMP441 I2S MEMS Mic & MAX98357A Class-D audio',
      'MFCC feature extraction & INT8 TensorFlow Lite Micro targets',
      'Circular audio pre-buffering for privacy-first cloud ASR gating',
    ],
    actionLabel: 'Explore Voice Lab',
    actionType: 'lab',
  },
  {
    num: '04',
    title: 'SPATIAL COMPUTING & COMPUTER VISION',
    summary:
      '3rd Prize at CODE2PLAY 2026 (CAMPUS PULSE 2030, Oct 13, 2026), NEXORA XR Android spatial OS, SENTIENCE emotion AI, and AIRSCRIBE AR drawing.',
    bullets: [
      'Unity 6.7 LTS, Google ARCore, URP & HLSL stereoscopic shaders',
      '21-joint MediaPipe hand tracking & ONNX Runtime Web',
      '90-team CODE2PLAY sustainability simulation with QR controller',
    ],
    actionLabel: 'Open 3D Universe',
    actionType: 'universe',
  },
  {
    num: '05',
    title: 'LEADERSHIP & COMPETITIONS',
    summary:
      'Student Coordinator for RED RECODE REBUILD 2026 (1,518 registrations, Dept. of EIE & IEEE CSS) and XploitX CTF forensic TCP participant.',
    bullets: [
      'RED RECODE REBUILD 2026 — 521 registered teams across colleges',
      'Sri Sairam Engineering College · Dept. of EIE & IEEE CSS Chapter',
      'XploitX CTF RFC 7323 PAWS forensic TCP stream analysis',
    ],
    actionLabel: 'View GitHub Activity',
    actionType: 'github',
  },
];

interface CapabilitiesMilestonesSectionProps {
  onOpenTool: (tool: 'lab' | 'robotics' | 'universe' | 'github') => void;
}

export function CapabilitiesMilestonesSection({ onOpenTool }: CapabilitiesMilestonesSectionProps) {
  const [activeNum, setActiveNum] = useState<string>('01');

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative border-t border-white/10 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#a8adb5] uppercase">
              DISCIPLINES &amp; MILESTONES
            </p>
            <h2
              id="capabilities-heading"
              className="mt-3 font-display text-4xl leading-none font-extrabold tracking-tight sm:text-6xl"
            >
              <span className="text-metallic">WHAT I</span>{' '}
              <span className="font-serif font-normal italic text-[#e5e7eb]">build</span>
            </h2>
          </div>
          <p className="font-mono text-xs text-[#a8adb5]">
            Select any discipline to expand verified credentials
          </p>
        </div>

        <div className="divide-y divide-white/12 border-y border-white/12">
          {ROWS.map((row) => {
            const isOpen = activeNum === row.num;
            return (
              <div key={row.num} className="transition-colors duration-200">
                <button
                  type="button"
                  onClick={() => setActiveNum(isOpen ? '' : row.num)}
                  aria-expanded={isOpen}
                  className={`flex w-full items-center justify-between gap-4 px-4 py-6 text-left transition sm:px-8 sm:py-7 ${
                    isOpen ? 'bg-[#ebe6dc] text-black' : 'bg-transparent text-white hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-6 sm:gap-12">
                    <span
                      className={`font-mono text-sm ${
                        isOpen ? 'text-black/70' : 'text-[#a8adb5]'
                      }`}
                    >
                      {row.num}
                    </span>
                    <span className="font-display text-lg font-extrabold tracking-tight sm:text-2xl">
                      {row.title}
                    </span>
                  </div>
                  <ArrowDownRight
                    className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-90 text-black' : 'text-[#a8adb5]'
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="grid grid-cols-1 gap-6 bg-[#ebe6dc] px-4 pb-8 text-black sm:grid-cols-12 sm:px-8">
                    <div className="sm:col-span-6 sm:pl-16">
                      <p className="text-sm leading-relaxed text-black/85">{row.summary}</p>
                      {row.actionLabel && row.actionType && (
                        <button
                          type="button"
                          onClick={() => onOpenTool(row.actionType!)}
                          className="mt-5 inline-flex items-center gap-2 rounded-full bg-black px-4 py-2 font-mono text-xs text-white transition hover:bg-black/85"
                        >
                          <span>{row.actionLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <ul className="space-y-2 text-xs font-medium text-black/80 sm:col-span-6">
                      {row.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2.5">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
