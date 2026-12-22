import { ACHIEVEMENTS } from './achievements';
import { PROFILE } from './profile';
import { PROJECTS } from './projects';
import { SKILL_DOMAINS } from './skills';

export interface KnowledgeDoc {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  answer: string;
  links?: { label: string; target: string }[];
}

export const PORTFOLIO_KNOWLEDGE_BASE: KnowledgeDoc[] = [
  {
    id: 'kb-identity',
    title: 'About Harish Sai Krishnan S',
    category: 'Profile',
    keywords: ['who', 'harish', 'about', 'background', 'college', 'education', 'sairam', 'department', 'chennai', 'bio'],
    answer: `${PROFILE.fullName} is an ${PROFILE.department} student at ${PROFILE.institution} in ${PROFILE.location}, and currently works as an Engineering Intern at ${PROFILE.company} (${PROFILE.internshipPeriod}). He builds intelligent systems across AI, robotics, electronics, and software.`,
  },
  {
    id: 'kb-minsakthi',
    title: 'MIN-SAKTHI — iSwiftPro Electronics',
    category: 'Experience',
    keywords: ['min-shakthi', 'min-sakthi', 'minsakthi', 'iswiftpro', 'intern', 'internship', 'energy', 'mqtt', 'postgresql', 'vercel', 'ssh', 'esp32'],
    answer: `At ${PROFILE.company} (${PROFILE.internshipPeriod}), Harish independently built and deployed the full-stack MIN-SAKTHI 5-channel energy monitoring platform: React/TypeScript cockpit, Express/Socket.IO API, MQTT ingestion with CRC32 framing, PostgreSQL history, Vercel launch, and SSH-administered infrastructure migration — while collaborating on ESP32 voltage/current validation.`,
    links: [{ label: 'Open Live Site', target: 'https://min-shakthi.vercel.app/' }],
  },
  {
    id: 'kb-robotics',
    title: 'Robotics, ROS 2 & HACKTRONICS',
    category: 'Robotics',
    keywords: ['robotics', 'robot', 'ros', 'ros2', 'turtlebot', 'gazebo', 'rviz', 'hacktronix', 'hacktronics', 'mcqueen', 'navigation', 'lidar', 'aerograsp', 'solidworks', 'aquaclean', 'prize'],
    answer: `With Team Lightning McQueen, Harish won 2nd Prize (₹10,000) at HACKTRONICS for a 3D LiDAR-Based Shelter Damage Inspection System (ROS 2, Gazebo, RViz, LiDAR point-cloud processing), and published the open-source LIGHTNING-MCQUEEN ROS 2 Nav2 BasicNavigator TurtleBot3 simulation package alongside AEROGRASP X1 CAD and AquaClean.`,
    links: [{ label: 'View Work', target: '#work' }],
  },
  {
    id: 'kb-sih-apex',
    title: 'APEX NOVA — Smart India Hackathon (SIH26172)',
    category: 'Embedded AI',
    keywords: ['sih', 'apex', 'nova', 'voice', 'wake', 'tinyml', 'esp32-s3', 'inmp441', 'tflite', 'mfcc', 'int8', 'sih26172'],
    answer: `For Smart India Hackathon 2026 (Problem Statement SIH26172, Team SEC26SIH0069), Team APEX NOVA engineered a low-latency edge voice activator pairing an ESP32-S3 and INMP441 I2S microphone with MFCC extraction, INT8 TinyML keyword spotting targets (<256 KB RAM, <10% idle CPU design goals), circular pre-buffering, and selective cloud ASR.`,
    links: [{ label: 'View Work', target: '#work' }],
  },
  {
    id: 'kb-xr-cv',
    title: 'Spatial Computing & Computer Vision',
    category: 'XR & Vision',
    keywords: ['nexora', 'xr', 'ar', 'vr', 'unity', 'arcore', 'mediapipe', 'airscribe', 'sentience', 'emotion', 'gesture'],
    answer: `Harish built NEXORA XR (Unity 6.7 LTS + ARCore + stereoscopic SBS lens shaders + 21-joint MediaPipe Android hand tracking), AIRSCRIBE (webcam MediaPipe gesture air-drawing workspace), SENTIENCE (MediaPipe + FER+ ONNX facial expression & attention monitor), and CAMPUS PULSE 2030 (3rd Prize at CODE2PLAY 2026).`,
    links: [{ label: 'View Work', target: '#work' }],
  },
  {
    id: 'kb-open-jarvis',
    title: 'Open JARVIS (In Development)',
    category: 'R&D',
    keywords: ['jarvis', 'open jarvis', 'assistant', 'groq', 'oled', 'max98357a', 'in development'],
    answer: `Open JARVIS is currently In Development as an exploratory embedded and multi-tool assistant combining ESP32-S3 + INMP441 + MAX98357A + SSD1306 hardware audio tests with planned modular tool orchestration.`,
    links: [{ label: 'View Work', target: '#work' }],
  },
  {
    id: 'kb-achievements',
    title: 'Hackathons, Prizes & Leadership',
    category: 'Achievements',
    keywords: ['hackathon', 'hackathons', 'achievement', 'achievements', 'rrr', 'red recode rebuild', 'ieee', 'xploitx', 'ctf', 'leadership', 'coordinator', 'code2play', 'campus pulse', 'prize', 'hacktronics'],
    answer: `Verified highlights include 2nd Prize (₹10,000) at HACKTRONICS (Team Lightning McQueen · 3D LiDAR inspection), 3rd Prize at CODE2PLAY 2026 (CAMPUS PULSE 2030 · Oct 13, 2026), Student Coordinator for RED RECODE REBUILD 2026 (1,518 registrations / 521 teams · Dept. of EIE & IEEE CSS Student Chapter), Smart India Hackathon 2026 Team APEX NOVA (SIH26172), and XploitX CTF forensic TCP challenge participation.`,
  },
  {
    id: 'kb-skills',
    title: 'Technical Stack & Engineering Tools',
    category: 'Skills',
    keywords: ['tech', 'technology', 'technologies', 'skills', 'stack', 'languages', 'python', 'typescript', 'react', 'c#', 'linux', 'cloudflare'],
    answer: `Core verified stack spans TypeScript, React, Node.js, Python, C#, HLSL/GLSL shaders, ROS 2 & Gazebo, Unity 6.7 / ARCore, MediaPipe & ONNX Runtime Web, ESP32 / ESP32-S3 (I2S), MQTT, PostgreSQL, SOLIDWORKS automation, Vercel, GitHub Pages, Cloudflare Workers, and Linux SSH infrastructure.`,
  },
  {
    id: 'kb-contact',
    title: 'Contact Information',
    category: 'Contact',
    keywords: ['contact', 'reach', 'hire', 'github', 'linkedin', 'email', 'phone', 'call', 'number', 'resume', 'recruiter'],
    answer: `You can reach ${PROFILE.fullName} in ${PROFILE.location} directly via email (${PROFILE.verifiedEmail}), phone (${PROFILE.verifiedPhone}), GitHub (${PROFILE.githubUrl}), or LinkedIn (${PROFILE.linkedinUrl}).`,
    links: [
      { label: 'Jump to Contact', target: '#contact' },
      { label: 'Email Harish', target: `mailto:${PROFILE.verifiedEmail}` },
      { label: 'Call Harish', target: `tel:${PROFILE.verifiedPhone.replace(/\s+/g, '')}` },
    ],
  },
];

export function queryPortfolioKnowledge(rawQuery: string): {
  reply: string;
  matchedDocs: KnowledgeDoc[];
  sourceMode: 'local-knowledge-index';
} {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      reply:
        'Ask about Harish’s Min-Sakthi internship at iSwiftPro Electronics, ROS 2 robotics (Lightning McQueen), NEXORA XR, SIH26172 APEX NOVA, verified skills, or contact details.',
      matchedDocs: PORTFOLIO_KNOWLEDGE_BASE.slice(0, 3),
      sourceMode: 'local-knowledge-index',
    };
  }

  const tokens = q.split(/[^a-z0-9-]+/).filter((t) => t.length > 1);

  const scored = PORTFOLIO_KNOWLEDGE_BASE.map((doc) => {
    let score = 0;
    const words = `${doc.title} ${doc.category} ${doc.answer}`.toLowerCase().split(/[^a-z0-9-]+/);
    for (const kw of doc.keywords) {
      if (kw.includes(' ') || kw.includes('-')) {
        if (q.includes(kw)) score += 6;
      } else if (tokens.includes(kw)) {
        score += 6;
      }
    }
    for (const tok of tokens) {
      if (doc.keywords.some((kw) => (tok.length >= 3 ? kw.includes(tok) : kw === tok))) score += 3;
      if (words.some((w) => (tok.length >= 3 ? w === tok || w.startsWith(tok) : w === tok))) score += 1;
    }
    return { doc, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    const projectHits = PROJECTS.filter(
      (p) =>
        tokens.some((t) => t.length >= 3 && p.title.toLowerCase().includes(t)) ||
        tokens.some((t) => t.length >= 3 && p.technologies.some((tech) => tech.toLowerCase().includes(t))),
    );
    if (projectHits.length > 0) {
      const top = projectHits[0];
      return {
        reply: `${top.title} (${top.status}): ${top.solution} Key technologies: ${top.technologies.join(', ')}.`,
        matchedDocs: [],
        sourceMode: 'local-knowledge-index',
      };
    }

    return {
      reply: `No verified portfolio entry matched "${rawQuery.trim()}". Try asking about Min-Sakthi, APEX NOVA (SIH26172), NEXORA XR, Autonomous Robotics, RED RECODE REBUILD 2026, or contact details. (${PROJECTS.length} verified projects, ${ACHIEVEMENTS.length} achievements, ${SKILL_DOMAINS.length} domains indexed locally.)`,
      matchedDocs: PORTFOLIO_KNOWLEDGE_BASE.slice(0, 2),
      sourceMode: 'local-knowledge-index',
    };
  }

  const topDocs = scored.slice(0, 2).map((s) => s.doc);
  const reply = topDocs.map((d) => d.answer).join('\n\n');

  return {
    reply,
    matchedDocs: topDocs,
    sourceMode: 'local-knowledge-index',
  };
}
