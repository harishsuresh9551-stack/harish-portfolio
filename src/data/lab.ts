export interface LabExhibit {
  id: string;
  code: string;
  title: string;
  domain: string;
  classification: 'Real Hardware Photo' | 'Actual CAD Render' | 'Live Platform Screenshot' | 'Illustrative Blueprint';
  specs: { label: string; value: string }[];
  description: string;
  image?: string;
  hasTurntable?: boolean;
  diagramNodes: string[];
}

export const LAB_EXHIBITS: LabExhibit[] = [
  {
    id: 'lab-esp32-voice',
    code: 'EXH-01 · EMBEDDED AUDIO',
    title: 'ESP32-S3 Edge Voice Activator Bench',
    domain: 'TinyML & Digital I2S Hardware',
    classification: 'Real Hardware Photo',
    image: 'assets/projects/apex-nova-prototype.webp',
    description:
      'Actual breadboard hardware prototype pairing an ESP32-S3 module with an INMP441 digital I2S MEMS microphone and I2C OLED display for wake-word detection and selective cloud streaming.',
    specs: [
      { label: 'MCU', value: 'ESP32-S3 (I2S Mode)' },
      { label: 'Audio Input', value: 'INMP441 I2S · GPIO 4/5/6 · 3.3V' },
      { label: 'Audio Out (R&D)', value: 'MAX98357A Class-D · GPIO 15/16/17' },
      { label: 'Target Envelope', value: '<256 KB RAM · INT8 KWS (Target)' },
    ],
    diagramNodes: ['INMP441 Mic', 'I2S DMA Buffer', 'ESP32-S3 Core', 'MFCC + INT8 KWS', 'Cloud ASR Gate'],
  },
  {
    id: 'lab-aerograsp-cad',
    code: 'EXH-02 · AERIAL ROBOTICS CAD',
    title: 'AEROGRASP X1 SOLIDWORKS Assembly',
    domain: 'Programmatic Mechanical Design',
    classification: 'Actual CAD Render',
    image: 'assets/projects/aerograsp-iso.webp',
    hasTurntable: true,
    description:
      'Multi-part mechanical CAD assembly generated programmatically with C# SOLIDWORKS API automation and PowerShell workflows. Interactive 12-angle turntable plays actual rendered frames.',
    specs: [
      { label: 'CAD Kernel', value: 'SOLIDWORKS 2025 Native .SLDASM' },
      { label: 'Automation', value: 'C# API + PowerShell Scripts' },
      { label: 'Sub-Assemblies', value: 'Spur Gear, Cam-Follower, Rack & Pinion' },
      { label: 'Scope', value: 'Virtual CAD Concept (Non-flight)' },
    ],
    diagramNodes: ['PowerShell Driver', 'C# SOLIDWORKS API', 'Parametric .SLDPRT', 'Mated .SLDASM', '12-Angle Turntable'],
  },
  {
    id: 'lab-minsakthi-iiot',
    code: 'EXH-03 · INDUSTRIAL IOT TELEMETRY',
    title: 'Min-Sakthi 5-Channel Sensing Stack',
    domain: 'Instrumentation & Cloud Telemetry',
    classification: 'Live Platform Screenshot',
    image: 'assets/projects/min-shakthi-overview.webp',
    description:
      'Sanitized instrumentation pipeline translating voltage and current channel measurements from ESP32 nodes over MQTT into PostgreSQL time-series records and live browser telemetry.',
    specs: [
      { label: 'Channels', value: '5 Independent Electrical Feed Channels' },
      { label: 'Integrity', value: 'CRC32 Packet Framing + Freshness Checks' },
      { label: 'Transport', value: 'MQTT Broker → Express / Socket.IO' },
      { label: 'Storage', value: 'PostgreSQL + Civil Timezone (IST)' },
    ],
    diagramNodes: ['V/I Sensors', 'ESP32 CRC32 Frame', 'MQTT Broker', 'Node Ingestion', 'PostgreSQL + Dashboard'],
  },
  {
    id: 'lab-nexora-optics',
    code: 'EXH-04 · SPATIAL OPTICS & XR',
    title: 'NEXORA Stereoscopic Passthrough Pipeline',
    domain: 'Mobile Mixed Reality & Computer Vision',
    classification: 'Live Platform Screenshot',
    image: 'assets/projects/nexora-headset.webp',
    description:
      'Binocular side-by-side rendering architecture in Unity 6.7 LTS combining AttitudeSensor 3DoF tracking, rear passthrough, K1/K2 barrel correction, and MediaPipe 21-joint hand tracking.',
    specs: [
      { label: 'Engine', value: 'Unity 6.7 LTS + URP 17.7 + ARCore 6.7' },
      { label: 'Stereo Output', value: '960–1280px Dual Eye RTs + OLED Mask' },
      { label: 'Hand Bridge', value: 'MediaPipe Tasks Vision 0.10.26.1 (Java)' },
      { label: 'Smoothing', value: 'One-Euro Scalar Filter + Pinch Dwell' },
    ],
    diagramNodes: ['Camera + Gyro', 'MediaPipe Android', 'OneEuro Filter', 'URP Spatial UI', 'SBS Barrel Shader'],
  },
];
