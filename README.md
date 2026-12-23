# HARISH SAI KRISHNAN S — Engineering Portfolio

**ENGINEER. DEVELOPER. INNOVATOR. · AI, Robotics, Embedded Systems & Full-Stack Engineering**  
Live URL: [`https://harishsuresh9551-stack.github.io/harish-portfolio/`](https://harishsuresh9551-stack.github.io/harish-portfolio/)

## Architecture & Highlights

- **Cinematic 2.5D Pixel-Mosaic Portrait & Three.js Opening Sequence:** Real 3D extruded brushed-chrome typography (`HARISH` and depth-interleaved `PORTFOLIO`) via subsetted Montserrat Black `TextGeometry`, procedural equirectangular studio reflections + vertical mirror gradient shader, pinpoint background starfield, volumetric slit, and a pure monochrome black-and-white 2.5D depth-displaced square pixel-mosaic portrait synthesized from `harish-original.png` + `harish-depth.png`, with immediate **Skip Intro**, **Replay**, `prefers-reduced-motion`, and WebGL fallback support.
- **Minimal Editorial Showcases & Case Studies:** Compact 6-link primary navigation (`HOME`, `ABOUT`, `EXPERIENCE`, `WORK`, `RESUME`, `CONTACT` plus `Menu` drawer), scroll-illuminated bio statement, dedicated internship band (`#experience`), alternating flagship showcases (`MIN-SAKTHI`, image-free `APEX NOVA · SIH26172`, `AUTONOMOUS Robotics` with illustrative MIT TurtleBot3 Gazebo & RViz visualization, `OPEN JARVIS` in development, `NEXORA Spatial XR`, `SENTIENCE & Airscribe`), and expandable case studies with full architectural breakdowns and simulators.
- **Interactive Studio Modules (Secondary Menu):** Engineering Lab (`AEROGRASP X1` 12-frame 360° SOLIDWORKS CAD turntable + SIH26172 breadboard exhibition), ROS 2 Nav2 TurtleBot simulation challenge, 3D Project Universe (`THREE.Sprite` WebGL constellation + accessible list), sanitized live GitHub integration, sandboxed Developer CLI, local **Ask Harish** knowledge search, direct verified résumé viewing/download (`Harish_Sai_Krishnan_S_Resume_Updated.pdf`), and printable Recruiter Mode with `mailto:` / `tel:` + copy actions.

## Local Development

```bash
npm install
npm run dev
```

## Verification & Quality Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run audit:security
```

## Updating Content

All portfolio metadata is cleanly separated from presentation inside `src/data/`:
- `src/data/profile.ts` — identity, bio, and internship timeline
- `src/data/projects.ts` — flagship showcases and archive entries
- `src/data/achievements.ts` — verified awards, hackathons, and leadership
- `src/data/skills.ts` — domain-to-project capability links
- `src/data/lab.ts` — Engineering Lab hardware and CAD exhibits
- `src/data/knowledgeBase.ts` — Ask Harish curated local knowledge index

See `docs/REPOSITORY_AUDIT.md`, `docs/PROJECT_VERIFICATION.md`, `docs/DESIGN_SYSTEM.md`, and `docs/DEVELOPMENT_LOG.md` for audit provenance and security rules.
