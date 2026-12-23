# Repository Audit — `harishsuresh9551-stack`

**Audit Date:** 2026-12-22  
**GitHub Account:** `harishsuresh9551-stack` (`https://github.com/harishsuresh9551-stack`)  
**Access Method:** Authenticated GitHub CLI (`gh`) + live browser inspection of public deployments  
**Scope:** 14 repositories (9 public, 5 private) + local workspace artifacts

> **Security & Confidentiality Policy:** Private repository source code, `.env` files, API keys, credentials, internal server addresses, and proprietary company details from `iSwiftPro Electronics Private Limited` are strictly excluded from public portfolio builds and documentation.

---

## 1. Public Repositories (Verified)

| Repository | Primary Language(s) | Live Deployment | Status | Verified Summary |
|---|---|---|---|---|
| [`harishsuresh9551-stack`](https://github.com/harishsuresh9551-stack/harishsuresh9551-stack) | Markdown / SVG | — | Active | GitHub profile README showcasing flagship engineering builds. |
| [`NEXORA-XR`](https://github.com/harishsuresh9551-stack/NEXORA-XR) | C# (82.7%), ShaderLab (10.5%), Java (4.7%), HLSL (2.1%) | — | Working Prototype (`v1.0.1-dev`, APK build passing) | Mixed-Reality Spatial Computing Headset & Smartphone OS for Android built with Unity 6.7 LTS (`6000.7.0f1`), AR Foundation `6.7.1`, Google ARCore, URP `17.7.0`, stereoscopic SBS barrel-distortion shaders, and 21-joint MediaPipe Android hand tracking. |
| `nanocore-obsidian` *(Excluded by owner directive)* | JavaScript | — | Excluded from portfolio showcase | Intentionally omitted from public portfolio UI and filtered out of live GitHub telemetry per owner instruction; external repository left untouched. |
| [`emotion-aware-video-reactor`](https://github.com/harishsuresh9551-stack/emotion-aware-video-reactor) | TypeScript (85.7%), CSS (11.3%), JS/HTML | [Live App (SENTIENCE)](https://harishsuresh9551-stack.github.io/emotion-aware-video-reactor/) | Deployed | Client-side real-time facial expression, study attention, and experimental drowsiness monitor powered by MediaPipe Face Landmarker, EfficientDet-Lite0, and FER+ via ONNX Runtime Web with 3D reactive orb. |
| [`AIRSCRIBE`](https://github.com/harishsuresh9551-stack/AIRSCRIBE) | TypeScript (77.4%), CSS (22.1%), JS/HTML | [Live Workspace](https://harishsuresh9551-stack.github.io/AIRSCRIBE/) | Deployed | Fullscreen transparent AR webcam drawing and air-writing workspace powered by Google MediaPipe Hand Landmarker Float16 WASM worker (1-finger instant draw, open-palm eraser, PNG export). |
| [`aerograsp-x1`](https://github.com/harishsuresh9551-stack/aerograsp-x1) | C#, PowerShell | — | CAD Concept | Aerial robotics manipulator concept combining programmatic SOLIDWORKS 2025 modeling/assembly automation via C# and PowerShell with orthographic CAD renders and 24-frame turntable visualization. |
| [`skillsync`](https://github.com/harishsuresh9551-stack/skillsync) | TypeScript (83.8%), CSS (14.2%), JS/HTML | [Live App](https://harishsuresh9551-stack.github.io/skillsync/) | Deployed | Privacy-first browser resume analyzer executing 68 weighted diagnostics across ATS readability and job-skill matching locally via PDF.js and Mammoth workers. |
| [`caught-on-wifi-site`](https://github.com/harishsuresh9551-stack/caught-on-wifi-site) | HTML | [Public Demo](https://harishsuresh9551-stack.github.io/caught-on-wifi-site/) | Deployed Demo | Public static browser preview for the `Caught on WiFi` RF analytics and synthetic 3D motion/radar workspace. |
| [`LIGHTNING-MCQUEEN`](https://github.com/harishsuresh9551-stack/LIGHTNING-MCQUEEN) | Python (`rclpy`, `nav2_simple_commander`) | — | Working Simulation | HackTronix 2.0 ROS 2 package (`lightning_mcqueen`) implementing autonomous `BasicNavigator` `PoseStamped` waypoint loops alongside a Gazebo `turtlebot3_world` SDF environment. |

---

## 2. Private Repositories (Audited, Publicly Redacted)

Source code, internal endpoints, MQTT broker URIs, database credentials, and private repository URLs are **never published**. Only high-level architectural facts and public live entrypoints are referenced:

| Repository | Visibility | Public Live Entrypoint | Sanitized Scope |
|---|---|---|---|
| `min-shakthi` | Private | [`https://min-shakthi.vercel.app/`](https://min-shakthi.vercel.app/) | Full-stack 5-channel energy monitoring workspace for iSwiftPro Electronics Private Limited (React/TypeScript frontend, Express/Socket.IO API, MQTT ingestion, PostgreSQL persistence, OTP auth). |
| `minsakthi-energy-dashboard` | Private | `https://minsakthi-energy-dashboard.vercel.app` | Early 5-channel Min-Sakthi monitoring dashboard deployed on Vercel (Oct 2026). |
| `minsakthi-vercel-to-cloudflare` | Private | `https://minsakthi-vercel-to-cloudflare.harish-suresh9551.workers.dev` | Infrastructure migration layer transitioning the Min-Sakthi frontend/edge proxy from Vercel toward Cloudflare Pages/Workers with retained backend telemetry. |
| `HARIFY` | Private | — | Music discovery and streaming web/Android (Capacitor) platform project. Retained out of flagship lineup due to private source status. |
| `caught-on-wifi` | Private | [`https://harishsuresh9551-stack.github.io/caught-on-wifi-site/`](https://harishsuresh9551-stack.github.io/caught-on-wifi-site/) | Local Windows WLAN analytics & synthetic 3D human/RF motion lab; represented publicly only via its published `caught-on-wifi-site` browser demo. |

---

## 3. Reference & External Verification Limitations

1. **LinkedIn Profile & Company Pages:** `https://www.linkedin.com/in/harish-sai-krishnan-s-a88203382/` returned HTTP `429` (rate limit / blank page) and `https://www.linkedin.com/company/swift-electronics` redirected to LinkedIn's authwall (`HTTP 999`). No unauthenticated LinkedIn data could be extracted; only confirmed user-provided facts and local/GitHub artifacts are published.
2. **Primary Visual Benchmark (`demo.codeandchill.store/portfolio/`):** Successfully inspected across initial 0–8.5s opening frames, full desktop scroll (`1440×900`), tablet (`862px`), and mobile (`390×844`).
3. **YouTube Short (`baid1iClEwc`):** Inspected (`GraphiqVibe`, `Graphic Design Portfolio!`, dynamic dark/red typography pacing benchmark).
4. **Verified Personal Résumé File:** Earlier workspace lookup located only an unrelated `Resume.docx` (`Kamalee S`), which remains strictly excluded. The owner subsequently supplied `Harish_Sai_Krishnan_S_Resume_Updated.docx`, which was exported unmodified to `public/Harish_Sai_Krishnan_S_Resume_Updated.pdf` and wired into the primary navigation (`RESUME`), mobile drawer, Contact footer, and Recruiter Mode (`View` + `Download PDF`).
