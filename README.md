# HARISH SAI KRISHNAN S — Engineering Portfolio

**ENGINEER. DEVELOPER. INNOVATOR. · AI, Robotics, Embedded Systems & Full-Stack Engineering**  
Live URL: [`https://harishsuresh9551-stack.github.io/harish-portfolio/`](https://harishsuresh9551-stack.github.io/harish-portfolio/)

## Architecture & Highlights

- **Cinematic 2.5D Portrait & Three.js Opening Sequence:** Real 3D extruded brushed-chrome typography (`HARISH` and depth-interleaved `PORTFOLIO`) via `TextGeometry`, studio `Lightformer` HDR reflections, crisp pinpoint star particles, volumetric beam, and a 96×128 2.5D depth-displaced portrait mesh (`harish-depth.png`) paired with the preserved original photograph (`harish-original.png`), with immediate **Skip Intro**, **Replay**, `prefers-reduced-motion`, and WebGL fallback support.
- **Minimal Editorial Showcases & Case Studies:** Compact 4-link primary navigation (`HOME`, `ABOUT`, `WORK`, `CONTACT`), scroll-illuminated bio statement, alternating flagship showcases (`MIN-SAKTHI`, `APEX NOVA · SIH26172`, `AUTONOMOUS Robotics`, `OPEN JARVIS` in development, `NEXORA Spatial XR`, `SENTIENCE & Airscribe`), and expandable case studies with full architectural breakdowns and simulators.
- **Interactive Studio Modules (Secondary Menu):** Engineering Lab (`AEROGRASP X1` 12-frame 360° SOLIDWORKS CAD turntable + SIH26172 breadboard exhibition), ROS 2 Nav2 TurtleBot simulation challenge, 3D Project Universe (`THREE.Sprite` WebGL constellation + accessible list), sanitized live GitHub integration, sandboxed Developer CLI, local **Ask Harish** knowledge search, and printable Recruiter Mode with `mailto:` / `tel:` + copy actions.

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
