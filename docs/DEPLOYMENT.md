# Deployment Guide — HARISH SAI KRISHNAN S Portfolio

## Target Hosting

- **Primary Static Host:** GitHub Pages (`https://harishsuresh9551-stack.github.io/harish-portfolio/`)
- **Repository:** `https://github.com/harishsuresh9551-stack/harish-portfolio`
- **Vite Base Path:** `/harish-portfolio/` (`vite.config.ts`)
- **SPA Routing:** Hash-synced modal/section navigation + `public/404.html` redirect guard

## Pre-Deployment Verification Gates

1. `npm run typecheck` — strict TypeScript check (`0` errors)
2. `npm run lint` — ESLint check across `src/` & `tests/`
3. `npm test` — Vitest verification of identity, project privacy, Ask Harish index, sandboxed CLI, and segmented portrait assets
4. `npm run build` — production Vite + Rollup bundle into `dist/`
5. `npm run audit:security` — scans `src/`, `public/`, and `dist/` for secrets, private endpoints, personal phone numbers, or private repo links

## Verified Live Deployment

- **GitHub Repository:** [`https://github.com/harishsuresh9551-stack/harish-portfolio`](https://github.com/harishsuresh9551-stack/harish-portfolio)
- **Live GitHub Pages URL:** [`https://harishsuresh9551-stack.github.io/harish-portfolio/`](https://harishsuresh9551-stack.github.io/harish-portfolio/) (`https_enforced: true`, `build_type: workflow`)
- **Measured Lighthouse Desktop Audit (`2026-12-22`):** Performance `78` (`FCP 1.0 s`, `LCP 1.0 s`, `CLS 0`, `TBT 400 ms`), Accessibility `96`, Best Practices `100`, SEO `100`

## Manual GitHub Pages Trigger

Automated via `.github/workflows/deploy.yml` on every push to `main`.
