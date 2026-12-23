export interface ProfileIdentity {
  fullName: string;
  shortName: string;
  location: string;
  institution: string;
  department: string;
  roleTitle: string;
  company: string;
  internshipPeriod: string;
  employmentStatus: string;
  identityLine: string;
  heroHeadline: string;
  headlinePrimary: string;
  headlineSecondary: string;
  tagline: string;
  aboutShort: string;
  summary: string;
  githubUsername: string;
  githubUrl: string;
  linkedinUrl: string;
  hasVerifiedResume: boolean;
  resumeFile: string;
  verifiedEmail: string;
  verifiedPhone: string;
}

export const PROFILE: ProfileIdentity = {
  fullName: 'HARISH SAI KRISHNAN S',
  shortName: 'HARISH',
  location: 'Chennai, India',
  institution: 'Sri Sairam Engineering College',
  department: 'Electronics and Instrumentation Engineering',
  roleTitle: 'Engineering Intern',
  company: 'iSwiftPro Electronics',
  internshipPeriod: 'October 2026 — Present',
  employmentStatus: 'Currently working',
  identityLine: 'ENGINEER. DEVELOPER. INNOVATOR.',
  heroHeadline: 'ENGINEER. DEVELOPER. INNOVATOR.',
  headlinePrimary: 'ENGINEER. DEVELOPER.',
  headlineSecondary: 'INNOVATOR.',
  tagline: 'I build intelligent systems across AI, robotics, electronics and software.',
  aboutShort: 'I build intelligent systems across AI, robotics, electronics and software.',
  summary:
    'Electronics & Instrumentation Engineering student at Sri Sairam Engineering College and Engineering Intern at iSwiftPro Electronics building intelligent systems across AI, robotics, industrial IoT, embedded hardware, and spatial computing.',
  githubUsername: 'harishsuresh9551-stack',
  githubUrl: 'https://github.com/harishsuresh9551-stack',
  linkedinUrl: 'https://www.linkedin.com/in/harish-sai-krishnan-s-a88203382/',
  hasVerifiedResume: true,
  resumeFile: 'Harish_Sai_Krishnan_S_Resume_Updated.pdf',
  verifiedEmail: 'harish.suresh9551@gmail.com',
  verifiedPhone: '+91 9500696913',
};

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  shortLine: string;
  projectTitle: string;
  liveUrl: string;
  summary: string;
  independentSoftwareScope: string[];
  collaborativeHardwareScope: string[];
  architectureStages: {
    stage: string;
    detail: string;
    protocol: string;
  }[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'iswiftpro-minsakthi',
    company: 'iSwiftPro Electronics',
    role: 'Engineering Intern',
    period: 'October 2026 — Present',
    location: 'Chennai, India',
    shortLine: 'Full-stack development, industrial IoT and embedded system integration.',
    projectTitle: 'MIN-SAKTHI — Intelligent Energy Monitoring Platform',
    liveUrl: 'https://min-shakthi.vercel.app/',
    summary:
      'Independently built and deployed the full-stack Min-Sakthi 5-channel energy monitoring platform — later migrating workloads from Vercel to company infrastructure via SSH — while collaborating on ESP32 measurement validation.',
    independentSoftwareScope: [
      'React & TypeScript 5-channel telemetry dashboard, historical charts, civil IST reporting & alerts',
      'Express API & Socket.IO real-time ingestion with MQTT messaging and CRC32 integrity verification',
      'PostgreSQL historical persistence & organization-isolated OTP authentication',
      'Initial Vercel deployment and SSH/PuTTY remote server administration migration',
    ],
    collaborativeHardwareScope: [
      'ESP32 5-channel electrical sensing integration with hardware team',
      'Voltage & current measurement calibration and prototype bench testing',
    ],
    architectureStages: [
      { stage: 'Energy Sensors', detail: '5-channel voltage & current transducers', protocol: 'Analog / CT' },
      { stage: 'ESP32 Edge', detail: 'Sampling, CRC32 framing & buffering', protocol: 'Firmware' },
      { stage: 'MQTT Broker', detail: 'Sanitized telemetry pub/sub stream', protocol: 'MQTT' },
      { stage: 'Backend API', detail: 'Ingestion worker & Socket.IO broadcast', protocol: 'Node.js / TS' },
      { stage: 'PostgreSQL', detail: 'Time-series electrical logs & civil rollup', protocol: 'SQL' },
      { stage: 'Web Cockpit', detail: 'Live monitoring, trends & alerts', protocol: 'React / Vite' },
    ],
  },
];
