# Design System — HARISH SAI KRISHNAN S Portfolio

## 1. Visual Direction & Benchmark Synthesis

Informed by live inspection of `https://demo.codeandchill.store/portfolio/` and engineered specifically for a multidisciplinary hardware/AI/robotics portfolio:

- **Monochromatic Luxury Palette:**
  - `--bg-obsidian`: `#050505` (primary void canvas)
  - `--bg-deep`: `#000000` (framing masks, OLED black contrast)
  - `--surface-graphite`: `#111113` / `#252525` (architectural panels, terminal shells, subtle 1px hairline borders `rgba(229, 231, 235, 0.12)`)
  - `--ink-titanium`: `#A8ADB5` (secondary metadata, technical indices, muted axis lines)
  - `--ink-silver`: `#E5E7EB` (metallic reflections, brushed gradients)
  - `--ink-pure`: `#FFFFFF` (high-contrast editorial headlines, primary body clarity)
  - `--accent-amber` (restrained semantic only): `#D4A853` / `#10B981` / `#EF4444` restricted purely to telemetry status dots (`LIVE SIMULATED`, `IN DEVELOPMENT`, `ROS 2 ACTIVE`).

## 2. Typography Architecture

- **Display / Metallic Geometric Sans:** `Syne` & `Space Grotesk` (700/800) — paired with 3D extruded bevel shaders in WebGL (`HARISH`, `PORTFOLIO`) and vertical brushed-chrome CSS gradients (`linear-gradient(180deg, #FFFFFF 0%, #E5E7EB 42%, #7D8592 100%)`) in editorial headers.
- **Editorial Contrast Serif:** `Instrument Serif` (italic/regular) — mixed inline inside project titles and subtitles (matching the high-craft editorial rhythm observed in `demo.codeandchill.store/portfolio/`, e.g. `BEYOND` *`hardware.`*).
- **Technical Monospace:** `JetBrains Mono` — used with `tabular-nums` for telemetry metrics, terminal mode, ROS coordinates, and hardware specifications.
- **Body Sans:** `Inter` — optimized readability (`15px–17px`, line-height `1.65`) with generous dark-space margins.

## 3. Motion & 3D Principles

1. **Stage-Choreographed 7s Opening:** Three.js `ExtrudeGeometry` bevelled chrome typography + GLSL particle field + progressive portrait materialization shader (keeping Harish's face 100% sharp, unpixelated, and faithful once settled).
2. **Smooth Scroll & Sticky Storytelling:** Lenis smooth scrolling paired with GSAP `ScrollTrigger` for sticky engineering showcases, horizontal shelf scroll, and masked image reveals.
3. **Adaptive Performance & Accessibility:**
   - Automatic `prefers-reduced-motion` static instant reveal
   - Instant `Skip Intro` button + `Replay Intro` trigger
   - Recruiter Mode toggle stripping heavy WebGL animations into a fast, printable executive layout
   - Off-screen / inactive-tab `requestAnimationFrame` throttling and strict Three.js geometry/material/texture disposal on unmount.
