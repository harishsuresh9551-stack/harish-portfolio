export interface AchievementItem {
  id: string;
  title: string;
  category: 'Leadership & Organizing' | 'Hackathon' | 'Technical Competition' | 'Society & Engineering';
  date: string;
  organization: string;
  role: string;
  summary: string;
  verifiedMetrics: string[];
  verificationNote: string;
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'hacktronix-2nd-prize',
    title: 'HACKTRONICS — 2nd Prize (₹10,000 Cash Award)',
    category: 'Hackathon',
    date: 'July 2026',
    organization: 'Team Lightning McQueen · Robotics & LiDAR Inspection',
    role: 'Team Member · ROS 2 & Simulation Engineer',
    summary:
      'Secured 2nd Prize and a ₹10,000 cash award with Team Lightning McQueen for a 3D LiDAR-Based Shelter Damage Inspection System built with ROS 2, Gazebo, RViz, and LiDAR point-cloud processing for automated scanning and structural damage detection — complemented by the open-source ROS 2 Nav2 TurtleBot3 waypoint repository.',
    verifiedMetrics: [
      '2nd Prize winner · ₹10,000 cash prize (Team Lightning McQueen)',
      '3D LiDAR-Based Shelter Damage Inspection System + public `LIGHTNING-MCQUEEN` ROS 2 Nav2 simulation repo',
    ],
    verificationNote: 'Verified via Harish Sai Krishnan S LinkedIn profile and public GitHub repository LIGHTNING-MCQUEEN.',
  },
  {
    id: 'code2play-campus-pulse',
    title: 'CODE2PLAY 2026 — 3rd Prize (CAMPUS PULSE 2030)',
    category: 'Hackathon',
    date: 'October 13, 2026',
    organization: 'Benchmark Confluence 5.0 · World Standards Day (BIS) · Sri Sairam Engineering College',
    role: 'Co-Developer (with Mohammed Yazer K & Lithesh U)',
    summary:
      'Entered as the 90th and final team and secured 3rd Prize for CAMPUS PULSE 2030: The Campus Crisis Simulator — a Unity 6 3D sustainability and campus crisis management simulation featuring water, electricity, and waste dynamics paired with a QR-linked wireless smartphone controller and live dashboard.',
    verifiedMetrics: [
      '3rd Prize out of 90 teams at Benchmark Confluence 5.0 / CODE2PLAY 2026',
      'Built Unity 6 3D campus simulation + wireless QR smartphone controller interface',
    ],
    verificationNote: 'Verified via Harish Sai Krishnan S LinkedIn project carousel and teammate post.',
  },
  {
    id: 'rrr-2026',
    title: 'RED RECODE REBUILD 2026 — Mini Inter-College Hackathon',
    category: 'Leadership & Organizing',
    date: 'September – October 2026',
    organization: 'Dept. of Electronics & Instrumentation Engineering · Sri Sairam Engineering College · IEEE Control Systems Society Student Chapter',
    role: 'Student Coordinator & Organizing Committee',
    summary:
      'Served on the student organizing team for the inter-college hardware/software hackathon ("Code Today · Solve Tomorrow · Rebuild the Future") across IoT, cybersecurity, AI, mobility, sustainability, and sensors.',
    verifiedMetrics: [
      '1,518 registration responses across 521 registered team entries (2–4 members per team)',
      'Coordinated promotional outreach, registration verification, and 100-mark multi-round judging logistics',
    ],
    verificationNote: 'Verified via official college poster, Welcome Speech DOCX, registration sheet (521 team rows), and LinkedIn activity (phone numbers redacted).',
  },
  {
    id: 'sih-2026-apex-nova',
    title: 'Smart India Hackathon 2026 — Team APEX NOVA (SIH26172)',
    category: 'Hackathon',
    date: '2026',
    organization: 'Team ID: SEC26SIH0069 · Sri Sairam Engineering College',
    role: 'Hardware & Embedded AI Team Member',
    summary:
      'Engineered an ESP32-S3 + INMP441 MEMS microphone TinyML wake-word activator targeting Smart Automation (Hardware category) with local keyword spotting and privacy-first selective cloud ASR.',
    verifiedMetrics: [
      'Built working breadboard prototype with ESP32-S3, INMP441 mic, and OLED status display',
      'Defined <256 KB RAM and <10% idle CPU architecture targets',
    ],
    verificationNote: 'Verified via SIH26172 Team Apex Nova presentation & prototype photo. Presented transparently as a team submission.',
  },
  {
    id: 'xploitx-ctf',
    title: 'XploitX Capture the Flag — Forensic TCP Analysis',
    category: 'Technical Competition',
    date: 'October 2026',
    organization: 'XploitX CTF',
    role: 'Forensic Network Challenge Participant',
    summary:
      'Analyzed high-throughput network packet captures (`tcp_schrodinger_mirror.pcap`) involving 32-bit sequence-number wrapping and RFC 7323 PAWS timestamp validation to reject injected ghost segments.',
    verifiedMetrics: [
      'Verified forensic challenge brief & Suricata/TCP audit artifacts (`I2_TCP_Schrodinger_Final`)',
    ],
    verificationNote: 'Challenge participation evidenced by local CTF case archive; leaderboard placement omitted without official certificate.',
  },
  {
    id: 'ieee-css-eie',
    title: 'IEEE Control Systems Society Student Chapter & Dept. of EIE',
    category: 'Society & Engineering',
    date: '2025 – Present',
    organization: 'Sri Sairam Engineering College, West Tambaram, Chennai',
    role: 'B.E. EIE Student & Chapter Organizer',
    summary:
      'Pursuing B.E. in Electronics and Instrumentation Engineering (2025–Present) while organizing inter-college hackathons and building multidisciplinary engineering prototypes.',
    verifiedMetrics: [
      'Verified student coordinator & IEEE CSS chapter collaboration on RED RECODE REBUILD 2026',
    ],
    verificationNote: 'Verified via LinkedIn Education record (2025–Present) and Sri Sairam EIE event materials.',
  },
];
