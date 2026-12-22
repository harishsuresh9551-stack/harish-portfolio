# Development Log — HARISH SAI KRISHNAN S Portfolio

## Phase 0 — Research, Reference Inspection & Verification (2026-12-22)
- Inspected primary reference `https://demo.codeandchill.store/portfolio/` across fresh load (`0–8.5s` animation stages), desktop (`1440×900`), tablet (`862×698`), and mobile (`390×844`). Captured reference screenshots for opening choreography, metallic gradient headers, sticky horizontal shelf, Breakout game, and dark fluid footer.
- Inspected live deployments `https://min-shakthi.vercel.app/`, `https://harishsuresh9551-stack.github.io/nanocore-obsidian/`, `https://github.com/harishsuresh9551-stack`, and YouTube Short `baid1iClEwc`.
- Inspected signed-in LinkedIn profile (`harish-sai-krishnan-s-a88203382`) and company page (`swift-electronics`), verifying HACKTRONICS 2nd Prize (₹10,000, 3D LiDAR Inspection), CODE2PLAY 3rd Prize (`CAMPUS PULSE 2030`, Oct 13, 2026), RED RECODE REBUILD 2026 (1,518 registrations), HARIFY, and B.E. EIE (`2025–Present`).
- Audited all 14 GitHub repositories via authenticated `gh` CLI (`9` public, `5` private) and cross-checked local project PDFs/PPTXs (`lowlateffvoiceact.pdf.pdf`, `RED_RECODE_REBUILD_2026` registration sheet & poster, `I2_TCP_Schrodinger_Final`, `AquaClean`, `Industrial_Motor_Monitoring`, `AEROMAX_360`).
- Located original portrait `harish-original.png` (`1,807,320` bytes) in workspace root. Verified no Harish résumé file exists locally (`Resume.docx` belongs to another individual and was excluded).
- Produced `docs/REPOSITORY_AUDIT.md`, `docs/PROJECT_VERIFICATION.md`, and `docs/DESIGN_SYSTEM.md`.

## Phases 1–6 — Portrait Segmentation, 3D Choreography, Interactive Sections & Verification
- Built border-connected BFS + torso/collar-locked perimeter alpha-matting pipeline (`scripts/process-assets.mjs`) generating `harish-portrait.png/.webp`, `harish-portrait-800.webp`, and `harish-og-preview.jpg` while leaving `harish-original.png` untouched.
- Extracted Slide 3 ESP32-S3 breadboard photo from `lowlateffvoiceact.pdf.pdf` and processed verified screenshots & 12 CAD turntable frames from `min-shakthi`, `NEXORA-XR`, `nanocore-obsidian`, `skillsync`, and `aerograsp-x1`.
- Built Three.js + R3F + GSAP 5-stage 7-second opening sequence (`HeroStage3D.tsx` + `HeroSection.tsx`) with extruded `HARISH` & `PORTFOLIO` chrome letters, GLSL particles/light beam, portrait materialization shader, Skip/Replay controls, `prefers-reduced-motion`, offscreen pause, and WebGL fallback.
- Implemented all portfolio sections, Engineering Lab, SIH26172 audio waveform demo, ROS 2 TurtleBot simulator + mini-game, Open JARVIS R&D showcase, 3D Project Universe + accessible list, Skills Matrix, Achievements Timeline, GitHub Live API section, Ask Harish FAQ assistant, sandboxed Developer CLI, Recruiter Mode, Contact section, Vitest suite, and security scanner.

## Phase 7 — Critical Visual Redesign & Content Refinement Pass (2026-12-22)
- Deep-inspected live reference motion choreography at `https://demo.codeandchill.store/portfolio/` across opening particle burst, 2.5D depth layering, scroll-scrubbed intro illumination, expandable numbered capability rows (`#ebe6dc`), alternating 2-column project compositions, and fluid contact card.
- Upgraded `scripts/process-assets.mjs` to generate `public/assets/portraits/harish-depth.png` alongside `harish-portrait.webp` while keeping `harish-original.png` untouched.
- Upgraded `src/shaders/heroShaders.ts` and `src/three/HeroStage3D.tsx` to render a 96x128 2.5D depth-displaced portrait mesh with dynamic Fresnel studio rim lighting, Z-buffer depth interaction with 3D extruded `HARISH` and `PORTFOLIO` chrome typography, mouse parallax, and scroll-driven camera depth.
- Reduced visible homepage copy by ~70%: streamlined top nav to 4 links (`HOME`, `ABOUT`, `WORK`, `CONTACT`) plus secondary studio drawer (`Menu`), moved technical problem/solution/architecture specs and interactive labs into Case Study modal (`ProjectCaseStudyModal.tsx` + `MinSakthiTelemetryDemo.tsx`) and `StudioToolsModal.tsx`, and built sleek numbered expandable discipline rows (`CapabilitiesMilestonesSection.tsx`).
- Removed NanoCore completely from portfolio projects, archive, skills, Engineering Lab, Ask Harish knowledge base, Recruiter Mode, CLI output, assets, and GitHub auto-sync filter while leaving external repository untouched.
- Published verified contact channels (`harish.suresh9551@gmail.com` with `mailto:` and `+91 9500696913` with `tel:`) plus copy-to-clipboard actions across Contact, Footer, Recruiter Mode, Ask Harish, and Developer CLI.
