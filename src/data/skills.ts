export interface SkillNode {
  name: string;
  projects: string[];
  note: string;
}

export interface SkillDomain {
  id: string;
  label: string;
  summary: string;
  skills: SkillNode[];
}

export const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'ai-cv',
    label: 'Artificial Intelligence & Vision',
    summary: 'Edge inference, real-time landmark vision, and local ONNX deployment.',
    skills: [
      { name: 'Python', projects: ['AUTONOMOUS', 'APEX NOVA'], note: 'ROS 2 nodes, ML tooling & forensic TCP analysis' },
      { name: 'TinyML & TFLite Micro', projects: ['APEX NOVA'], note: 'INT8 quantized wake-word pipeline design' },
      { name: 'MediaPipe Vision', projects: ['NEXORA', 'SENTIENCE &'], note: '21-joint hand tracking & 468-landmark face mesh' },
      { name: 'ONNX Runtime Web', projects: ['SENTIENCE &'], note: 'In-browser FER+ expression classification' },
    ],
  },
  {
    id: 'software',
    label: 'Full-Stack Software',
    summary: 'Production TypeScript interfaces, real-time APIs, and tested client architectures.',
    skills: [
      { name: 'TypeScript', projects: ['MIN-SAKTHI', 'SENTIENCE &', 'SKILLSYNC'], note: 'Strict typed SPAs, workers & API contracts' },
      { name: 'React & Vite', projects: ['MIN-SAKTHI', 'SENTIENCE &', 'SKILLSYNC'], note: 'Responsive state systems & live telemetry UIs' },
      { name: 'Node.js & Socket.IO', projects: ['MIN-SAKTHI'], note: 'Telemetry ingestion & live WebSocket streaming' },
      { name: 'Git & GitHub Actions', projects: ['MIN-SAKTHI', 'NEXORA'], note: 'Automated CI/CD builds, Vitest & Playwright suites' },
    ],
  },
  {
    id: 'robotics',
    label: 'Robotics & CAD Automation',
    summary: 'Autonomous ROS 2 navigation loops and programmatic mechanical assemblies.',
    skills: [
      { name: 'ROS 2 (rclpy / Nav2)', projects: ['AUTONOMOUS'], note: 'BasicNavigator waypoint loops & LiDAR inspection' },
      { name: 'Gazebo & RViz', projects: ['AUTONOMOUS'], note: 'SDF simulation worlds & point-cloud visualization' },
      { name: 'SOLIDWORKS 2025 API', projects: ['AEROGRASP X1'], note: 'Programmatic C# & PowerShell CAD assemblies' },
      { name: 'C# & PowerShell', projects: ['NEXORA', 'AEROGRASP X1'], note: 'Unity spatial runtime & CAD automation' },
    ],
  },
  {
    id: 'embedded-iiot',
    label: 'Embedded & Industrial IoT',
    summary: 'Microcontroller telemetry, digital audio buses, and time-series persistence.',
    skills: [
      { name: 'ESP32 / ESP32-S3', projects: ['MIN-SAKTHI', 'APEX NOVA', 'OPEN JARVIS', 'AQUACLEAN'], note: 'Energy telemetry, I2S voice nodes & Wi-Fi control' },
      { name: 'INMP441 & MAX98357A (I2S)', projects: ['APEX NOVA', 'OPEN JARVIS'], note: 'Digital MEMS mic capture & class-D I2S playback' },
      { name: 'MQTT & PostgreSQL', projects: ['MIN-SAKTHI'], note: 'Broker ingestion, CRC32 framing & time-series history' },
    ],
  },
  {
    id: 'cloud-spatial',
    label: 'Cloud, Infra & Spatial Computing',
    summary: 'Edge deployments, Linux SSH administration, and Android XR.',
    skills: [
      { name: 'Unity 6 & ARCore', projects: ['NEXORA', 'CAMPUS PULSE 2030'], note: 'Stereoscopic SBS shaders & 6DoF spatial anchors' },
      { name: 'HLSL / GLSL Shaders', projects: ['NEXORA'], note: 'Lens warp shaders & 2.5D depth/chrome rendering' },
      { name: 'Vercel, Cloudflare & Linux SSH', projects: ['MIN-SAKTHI', 'HARIFY'], note: 'Production hosting & remote infrastructure migration' },
    ],
  },
];
