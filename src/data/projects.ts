export type VerificationStatus =
  | 'Deployed'
  | 'Working Prototype'
  | 'Working Simulation'
  | 'In Development'
  | 'CAD Concept'
  | 'Research Concept'
  | 'Team Project';

export type ProjectCategory =
  | 'Industrial IoT'
  | 'Spatial Computing'
  | 'Embedded Systems'
  | 'Robotics'
  | 'Artificial Intelligence'
  | 'Software Engineering'
  | 'Electronics'
  | 'Cloud Infrastructure';

export interface ProjectItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  titleSerifWord?: string;
  subtitle: string;
  shortSentence: string;
  category: ProjectCategory;
  clusters: ProjectCategory[];
  status: VerificationStatus;
  isFlagship: boolean;
  isTeamProject?: boolean;
  year: string;
  problem: string;
  solution: string;
  architecture: string;
  contribution: string;
  technologies: string[];
  highlights: string[];
  publicRepoUrl?: string;
  liveUrl?: string;
  image?: string;
  gallery?: { src: string; caption: string }[];
  visibilityNote: string;
  verificationBasis: string;
  interactiveDemo?: 'min-shakthi' | 'apex-nova' | 'robotics' | 'open-jarvis' | 'aerograsp';
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'min-shakthi',
    slug: 'min-shakthi',
    index: '01',
    title: 'MIN-SAKTHI',
    titleSerifWord: 'Energy',
    subtitle: '5-Channel Industrial Energy Intelligence · iSwiftPro Electronics',
    shortSentence: 'Intelligent industrial energy monitoring.',
    category: 'Industrial IoT',
    clusters: ['Industrial IoT', 'Software Engineering', 'Cloud Infrastructure', 'Embedded Systems'],
    status: 'Deployed',
    isFlagship: true,
    year: '2026',
    problem:
      'Industrial facilities need continuous multi-channel electrical visibility (voltage, current, active power, cost analytics) that withstands broker dropouts without showing false live states.',
    solution:
      'Built an end-to-end telemetry web cockpit and ingestion pipeline combining CRC32 payload validation, cadence-aware device freshness, PostgreSQL historical storage, and real-time Socket.IO streaming.',
    architecture:
      'Energy Sensors → ESP32 → MQTT → Backend Ingestion & Socket.IO → PostgreSQL → React Web Dashboard.',
    contribution:
      'Independently developed and deployed the complete software platform (frontend, backend, MQTT pipeline, PostgreSQL, Vercel launch, and SSH server migration). Collaborated on ESP32 measurement validation.',
    technologies: ['React', 'TypeScript', 'MQTT', 'PostgreSQL', 'Linux / SSH'],
    highlights: [
      '5-channel composite electrical tracking with CRC32 validation',
      'Civil-timezone (Asia/Kolkata) kWh & cost reporting',
      'Vercel production launch & SSH infrastructure migration',
    ],
    liveUrl: 'https://min-shakthi.vercel.app/',
    image: 'assets/projects/min-shakthi-landing.webp',
    gallery: [
      { src: 'assets/projects/min-shakthi-landing.webp', caption: 'Public platform landing page' },
      { src: 'assets/projects/min-shakthi-overview.webp', caption: 'Sanitized telemetry workspace overview (synthetic fixture)' },
      { src: 'assets/projects/min-shakthi-usage.webp', caption: 'Hourly load profile & tariff view (illustrative data)' },
    ],
    visibilityNote: 'Source repository is private to iSwiftPro Electronics. Simulator uses synthetic data only.',
    verificationBasis: 'Live inspection of min-shakthi.vercel.app + sanitized architecture verification.',
    interactiveDemo: 'min-shakthi',
  },
  {
    id: 'apex-nova',
    slug: 'apex-nova',
    index: '02',
    title: 'APEX NOVA',
    titleSerifWord: 'Edge Voice',
    subtitle: 'Low-Latency TinyML Wake-Word Activator · SIH26172',
    shortSentence: 'Low-latency edge voice intelligence.',
    category: 'Embedded Systems',
    clusters: ['Embedded Systems', 'Artificial Intelligence', 'Electronics'],
    status: 'Team Project',
    isFlagship: true,
    isTeamProject: true,
    year: '2026',
    problem:
      'Always-on cloud voice assistants stream raw ambient audio continuously, inflating latency, bandwidth costs, and privacy exposure.',
    solution:
      'Designed a hybrid edge-first pipeline running MFCC extraction and INT8 TinyML keyword spotting on ESP32-S3 with an INMP441 I2S microphone, gating a circular pre-buffer before selective cloud ASR.',
    architecture:
      'INMP441 I2S Mic → Audio Framing → MFCC Extraction → INT8 TinyML KWS → Circular Pre-Buffer → Selective Cloud ASR.',
    contribution:
      'Team member in Team APEX NOVA (SEC26SIH0069), contributing to ESP32-S3 + INMP441 breadboard prototyping and edge-cloud voice routing.',
    technologies: ['ESP32-S3', 'INMP441 I2S', 'TinyML', 'TFLite Micro', 'INT8'],
    highlights: [
      'Physical ESP32-S3 + INMP441 + OLED breadboard prototype',
      'Architecture targets: <256 KB RAM & <10% idle CPU',
      'Circular pre-buffer eliminates continuous cloud audio upload',
    ],
    image: 'assets/projects/apex-nova-prototype.webp',
    gallery: [
      { src: 'assets/projects/apex-nova-prototype.webp', caption: 'ESP32-S3 + INMP441 MEMS mic + OLED prototype (SIH26172)' },
    ],
    visibilityNote: 'Smart India Hackathon 2026 hardware submission (Team SEC26SIH0069). Targets labeled as design goals.',
    verificationBasis: 'Verified via SIH26172 presentation & real hardware breadboard photograph.',
    interactiveDemo: 'apex-nova',
  },
  {
    id: 'autonomous-robotics',
    slug: 'autonomous-robotics',
    index: '03',
    title: 'AUTONOMOUS',
    titleSerifWord: 'Robotics',
    subtitle: 'ROS 2 TurtleBot3 Navigation & 3D LiDAR Inspection · HACKTRONICS 2nd Prize',
    shortSentence: 'ROS-powered intelligent navigation.',
    category: 'Robotics',
    clusters: ['Robotics', 'Software Engineering', 'Artificial Intelligence'],
    status: 'Working Simulation',
    isFlagship: true,
    isTeamProject: true,
    year: '2026',
    problem:
      'Autonomous navigation and structural shelter inspection in hazardous zones require deterministic ROS 2 waypoint planning, Gazebo verification, and 3D LiDAR perception.',
    solution:
      'Built the lightning_mcqueen ROS 2 Python package driving TurtleBot3 through cyclic Nav2 waypoints in Gazebo, alongside Team Lightning McQueen’s 2nd-Prize HACKTRONICS 3D LiDAR damage inspection workflow.',
    architecture:
      'Gazebo SDF World / 3D LiDAR Scan ↔ ROS 2 Nav2 (rclpy + BasicNavigator) ↔ RViz & Point-Cloud Analysis.',
    contribution:
      'Co-developed the ROS 2 lightning_mcqueen waypoint loop node, Gazebo world, and Team Lightning McQueen LiDAR inspection system (HACKTRONICS 2nd Prize, ₹10,000).',
    technologies: ['ROS 2', 'Python', 'Nav2', 'Gazebo', 'RViz'],
    highlights: [
      'Team Lightning McQueen · 2nd Prize (₹10,000) at HACKTRONICS',
      'Open-source LIGHTNING-MCQUEEN ROS 2 Nav2 package',
      'Includes interactive browser TurtleBot simulation',
    ],
    publicRepoUrl: 'https://github.com/harishsuresh9551-stack/LIGHTNING-MCQUEEN',
    image: 'assets/projects/aerograsp-iso.webp',
    gallery: [
      { src: 'assets/projects/aerograsp-iso.webp', caption: 'AEROGRASP X1 SOLIDWORKS robotic manipulator CAD concept' },
    ],
    visibilityNote: 'Public GitHub repository. Browser simulator is an illustrative interactive simulation.',
    verificationBasis: 'Verified via github.com/harishsuresh9551-stack/LIGHTNING-MCQUEEN and LinkedIn HACKTRONICS confirmation.',
    interactiveDemo: 'robotics',
  },
  {
    id: 'open-jarvis',
    slug: 'open-jarvis',
    index: '04',
    title: 'OPEN JARVIS',
    titleSerifWord: 'Assistant',
    subtitle: 'Modular Embedded Voice & Tool Assistant · In Development',
    shortSentence: 'AI assistant with integrated API tools.',
    category: 'Artificial Intelligence',
    clusters: ['Artificial Intelligence', 'Embedded Systems', 'Software Engineering'],
    status: 'In Development',
    isFlagship: true,
    year: '2026',
    problem:
      'Bridging physical microcontroller voice I/O nodes with modular tool-orchestrated AI workflows without rigid proprietary lock-in.',
    solution:
      'Active R&D pairing ESP32-S3, INMP441 I2S capture, MAX98357A amplifier, and SSD1306 OLED feedback with chunked STT/LLM/TTS streaming and planned modular tool adapters.',
    architecture:
      'INMP441 Mic → ESP32-S3 Streamer → STT / LLM / TTS Pipeline → MAX98357A Speaker + Modular Tool Bus.',
    contribution:
      'Hardware breadboard wiring, I2S pin mapping, OLED animated face prototyping, and chunked streaming experiments.',
    technologies: ['ESP32-S3', 'I2S Audio', 'Arduino C++', 'SSD1306 OLED', 'API Tools'],
    highlights: [
      'Explicitly marked In Development — active embedded audio R&D',
      'Hardware verified with INMP441 + MAX98357A + ESP32-S3',
      'Modular tool-calling capabilities in progressive build',
    ],
    visibilityNote: 'In Development; unimplemented features are not claimed as finished.',
    verificationBasis: 'Verified via local ESP32-S3 voice sketches and I2S wiring specifications.',
    interactiveDemo: 'open-jarvis',
  },
  {
    id: 'nexora-xr',
    slug: 'nexora-xr',
    index: '05',
    title: 'NEXORA',
    titleSerifWord: 'Spatial XR',
    subtitle: 'Android Binocular Mixed-Reality Spatial OS · Unity 6.7 & ARCore',
    shortSentence: 'Smartphone mixed-reality spatial computing.',
    category: 'Spatial Computing',
    clusters: ['Spatial Computing', 'Artificial Intelligence', 'Software Engineering'],
    status: 'Working Prototype',
    isFlagship: true,
    year: '2026',
    problem:
      'Dedicated XR headsets remain expensive, while mobile AR often lacks stereoscopic headset optics and controller-free hand interaction.',
    solution:
      'Built an Android spatial OS in Unity 6.7 LTS & ARCore switching dynamically between Headset Mixed Reality, 360 VR Cinema, Handheld 6DoF AR, and Desk Stand modes with 21-joint MediaPipe hand tracking.',
    architecture:
      'Camera + AttitudeSensor → MediaPipe Java Bridge → OneEuro Gesture Router → Unity URP Stereoscopic SBS Renderer.',
    contribution:
      'Sole creator across C# spatial OS architecture, HLSL barrel-distortion shaders, MediaPipe Java bridge, and spatial productivity apps.',
    technologies: ['Unity 6.7', 'C#', 'ARCore', 'HLSL', 'MediaPipe'],
    highlights: [
      'Binocular SBS stereo shader with K1/K2 lens distortion',
      '21-joint MediaPipe two-hand air-gesture interaction',
      'Passing Android ARM64 APK build (v1.0.1-dev)',
    ],
    publicRepoUrl: 'https://github.com/harishsuresh9551-stack/NEXORA-XR',
    image: 'assets/projects/nexora-headset.webp',
    gallery: [
      { src: 'assets/projects/nexora-headset.webp', caption: 'Binocular stereoscopic Headset Mixed Reality mode' },
      { src: 'assets/projects/nexora-board.webp', caption: '3D Spatial Whiteboard & floating UI windows' },
      { src: 'assets/projects/nexora-overview.webp', caption: 'NEXORA XR spatial computing architecture' },
    ],
    visibilityNote: 'Public GitHub repository.',
    verificationBasis: 'Verified via github.com/harishsuresh9551-stack/NEXORA-XR and LinkedIn carousel.',
  },
  {
    id: 'vision-suite',
    slug: 'vision-suite',
    index: '06',
    title: 'SENTIENCE &',
    titleSerifWord: 'Airscribe',
    subtitle: 'Client-Side MediaPipe & ONNX Vision Applications · Deployed',
    shortSentence: 'Browser-local emotion & gesture intelligence.',
    category: 'Artificial Intelligence',
    clusters: ['Artificial Intelligence', 'Spatial Computing', 'Software Engineering'],
    status: 'Deployed',
    isFlagship: true,
    year: '2026',
    problem:
      'Camera-based facial analytics and gesture tools often stream raw video to remote servers, creating privacy risks and latency.',
    solution:
      'Built two client-side vision web apps running 100% in browser memory: SENTIENCE (FER+ ONNX emotion & study distraction detection) and AIRSCRIBE (MediaPipe webcam AR air-writing workspace).',
    architecture:
      'Webcam Frame → Web Worker MediaPipe WASM / ONNX Runtime Web → Landmark Inference → AR Canvas / 3D Orb.',
    contribution:
      'Designed, tested, and deployed both TypeScript/React computer vision applications to GitHub Pages.',
    technologies: ['TypeScript', 'React', 'MediaPipe', 'ONNX Web', 'Vite'],
    highlights: [
      '100% on-device browser inference — zero video uploads',
      '1-finger air writing & open-palm erasing in AIRSCRIBE',
      '468-landmark face tracking & FER+ scoring in SENTIENCE',
    ],
    publicRepoUrl: 'https://github.com/harishsuresh9551-stack/emotion-aware-video-reactor',
    liveUrl: 'https://harishsuresh9551-stack.github.io/AIRSCRIBE/',
    visibilityNote: 'Both repositories are public and live on GitHub Pages.',
    verificationBasis: 'Verified via emotion-aware-video-reactor and AIRSCRIBE repositories.',
  },
  // Secondary Archive Entries (Accessible via Case Study / Archive Drawer)
  {
    id: 'aerograsp-x1',
    slug: 'aerograsp-x1',
    index: '07',
    title: 'AEROGRASP X1',
    titleSerifWord: 'CAD',
    subtitle: 'Programmatic SOLIDWORKS 2025 Aerial Manipulator Concept',
    shortSentence: 'Automated C# & PowerShell SOLIDWORKS robotic arm concept.',
    category: 'Robotics',
    clusters: ['Robotics', 'Electronics', 'Software Engineering'],
    status: 'CAD Concept',
    isFlagship: false,
    year: '2026',
    problem:
      'Iterating multi-rotor frames paired with articulated manipulators demands fast parametric CAD assembly generation.',
    solution:
      'Automated SOLIDWORKS 2025 part and assembly builds via C# API scripts and PowerShell orchestration, producing orthographic renders and a 12-angle turntable.',
    architecture: 'PowerShell Orchestrator → C# SOLIDWORKS API → Native .SLDASM → Turntable Renders.',
    contribution: 'Created CAD automation scripts, mechanical assemblies, and exhibition renders.',
    technologies: ['SOLIDWORKS', 'C#', 'PowerShell', 'CAD Automation'],
    highlights: [
      'Programmatic gear & manipulator assembly modeling',
      '12-angle interactive exhibition turntable in Lab',
    ],
    publicRepoUrl: 'https://github.com/harishsuresh9551-stack/aerograsp-x1',
    image: 'assets/projects/aerograsp-iso.webp',
    gallery: [
      { src: 'assets/projects/aerograsp-iso.webp', caption: 'SOLIDWORKS isometric CAD assembly' },
      { src: 'assets/projects/aerograsp-front.webp', caption: 'Front orthographic view' },
      { src: 'assets/projects/aerograsp-top.webp', caption: 'Top orthographic view' },
      { src: 'assets/projects/aerograsp-right.webp', caption: 'Right orthographic view' },
    ],
    visibilityNote: 'Virtual CAD concept (non-flight).',
    verificationBasis: 'Verified via github.com/harishsuresh9551-stack/aerograsp-x1.',
    interactiveDemo: 'aerograsp',
  },
  {
    id: 'campus-pulse-2030',
    slug: 'campus-pulse-2030',
    index: '08',
    title: 'CAMPUS PULSE 2030',
    titleSerifWord: 'Sim',
    subtitle: 'Unity 6 Campus Sustainability Simulation · CODE2PLAY 3rd Prize',
    shortSentence: '3D campus sustainability simulator with QR phone controller.',
    category: 'Spatial Computing',
    clusters: ['Spatial Computing', 'Software Engineering'],
    status: 'Team Project',
    isFlagship: false,
    isTeamProject: true,
    year: '2026',
    problem:
      'Demonstrating real-time campus resource trade-offs requires interactive multi-device simulation.',
    solution:
      'Built a Unity 6 3D campus crisis simulator covering water, electricity, and waste systems controlled wirelessly via QR-paired smartphone.',
    architecture: 'Unity 6 3D Engine ↔ QR Smartphone Controller ↔ Live Sustainability Dashboard.',
    contribution: 'Co-created with Mohammed Yazer K & Lithesh U (CODE2PLAY 2026, 3rd Prize out of 90 teams).',
    technologies: ['Unity 6', 'C#', 'QR Control', '3D Simulation'],
    highlights: ['3rd Prize at CODE2PLAY 2026 (Oct 13, 2026)'],
    visibilityNote: 'Verified competition project.',
    verificationBasis: 'Verified via LinkedIn CODE2PLAY 2026 showcase.',
  },
  {
    id: 'skillsync',
    slug: 'skillsync',
    index: '09',
    title: 'SKILLSYNC',
    titleSerifWord: 'ATS',
    subtitle: 'Privacy-First Resume Diagnostics · 68 Client-Side Checks',
    shortSentence: 'Zero-upload browser resume analyzer and job matcher.',
    category: 'Software Engineering',
    clusters: ['Software Engineering', 'Artificial Intelligence'],
    status: 'Deployed',
    isFlagship: false,
    year: '2026',
    problem: 'Uploading personal resumes to opaque SaaS checkers exposes sensitive data.',
    solution:
      'Created a client-side React/TypeScript engine parsing PDF/DOCX locally with 68 explainable diagnostics.',
    architecture: 'Local PDF.js / Mammoth Workers → 68 Rules + Matcher → Printable HTML Report.',
    contribution: 'Architected static diagnostic engine, Playwright/Vitest suite, and Pages release.',
    technologies: ['TypeScript', 'React', 'PDF.js', 'Vite'],
    highlights: ['100% browser-local parsing with zero server uploads'],
    publicRepoUrl: 'https://github.com/harishsuresh9551-stack/skillsync',
    liveUrl: 'https://harishsuresh9551-stack.github.io/skillsync/',
    image: 'assets/projects/skillsync-landing.webp',
    visibilityNote: 'Public GitHub repository.',
    verificationBasis: 'Verified via github.com/harishsuresh9551-stack/skillsync.',
  },
  {
    id: 'caught-on-wifi',
    slug: 'caught-on-wifi',
    index: '10',
    title: 'CAUGHT ON WIFI',
    titleSerifWord: 'RF Lab',
    subtitle: 'WLAN Signal Analytics & Synthetic 3D Motion Workstation',
    shortSentence: 'Browser RF signal visualizer and synthetic 3D room lab.',
    category: 'Electronics',
    clusters: ['Electronics', 'Software Engineering', 'Spatial Computing'],
    status: 'Deployed',
    isFlagship: false,
    year: '2026',
    problem: 'Visualizing wireless FFT perturbations and spatial occupancy intuitively in the browser.',
    solution: 'Built a multi-view RF signal lab with synthetic radar/heatmap demos deployed to GitHub Pages.',
    architecture: 'FFT Signal Engine + Synthetic Motion Lab → WebGL Viewport.',
    contribution: 'Built public static browser demonstration.',
    technologies: ['TypeScript', 'WebGL', 'FFT', 'GitHub Pages'],
    highlights: ['Public browser demo deployed on GitHub Pages'],
    publicRepoUrl: 'https://github.com/harishsuresh9551-stack/caught-on-wifi-site',
    liveUrl: 'https://harishsuresh9551-stack.github.io/caught-on-wifi-site/',
    visibilityNote: 'Public static demo linked; desktop repo remains private.',
    verificationBasis: 'Verified via caught-on-wifi-site public repo.',
  },
  {
    id: 'harify',
    slug: 'harify',
    index: '11',
    title: 'HARIFY',
    titleSerifWord: 'Audio',
    subtitle: 'Ad-Free High-Fidelity Music Streaming Platform · In Development',
    shortSentence: 'Multi-provider audio player with real-time 5-band equalizer.',
    category: 'Software Engineering',
    clusters: ['Software Engineering', 'Cloud Infrastructure'],
    status: 'In Development',
    isFlagship: false,
    year: '2026',
    problem: 'Unifying open music streams, local hi-res vaults, and parametric EQ cleanly.',
    solution: 'Building a mobile-first TypeScript/React streaming workspace deployed with Cloudflare Workers.',
    architecture: 'Multi-API Music Adapters → Web Audio 5-Band EQ → Cloudflare Static Assets.',
    contribution: 'Designed audio engine, responsive UI, and Cloudflare Worker deployment.',
    technologies: ['TypeScript', 'React', 'Web Audio', 'Cloudflare'],
    highlights: ['Showcased publicly on LinkedIn; private repo in active development'],
    visibilityNote: 'Private repository under active development.',
    verificationBasis: 'Verified via LinkedIn showcase.',
  },
  {
    id: 'aquaclean',
    slug: 'aquaclean',
    index: '12',
    title: 'AQUACLEAN',
    titleSerifWord: 'Bot',
    subtitle: 'Solar-Powered Autonomous Surface Waste Collector',
    shortSentence: 'ESP32 & BLDC autonomous floating water-waste skimmer.',
    category: 'Robotics',
    clusters: ['Robotics', 'Embedded Systems', 'Electronics'],
    status: 'Team Project',
    isFlagship: false,
    isTeamProject: true,
    year: '2025–2026',
    problem: 'Accumulated floating plastics degrade urban lakes and require manual cleanup.',
    solution: 'Designed an ESP32-controlled solar surface craft with BLDC propulsion and mechanical picker drum.',
    architecture: 'Solar Bank → ESP32 → BLDC ESC Propulsion + DC Picker → Wi-Fi UI.',
    contribution: 'Embedded control design, ESP32 telemetry planning, and Solveathon 4.0 engineering deck.',
    technologies: ['ESP32', 'BLDC / ESC', 'Solar Power', 'MATLAB'],
    highlights: ['Presented at Sairam SDG Solveathon 4.0'],
    visibilityNote: 'Team engineering prototype.',
    verificationBasis: 'Verified via Solveathon 4.0 & AquaClean presentations.',
  },
];

export const FLAGSHIP_PROJECTS = PROJECTS.filter((p) => p.isFlagship);
export const ARCHIVE_PROJECTS = PROJECTS.filter((p) => !p.isFlagship);
