import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import sharp from 'sharp';

const ROOT = process.cwd();
const PORTRAITS_DIR = path.join(ROOT, 'public', 'assets', 'portraits');
const PROJECTS_DIR = path.join(ROOT, 'public', 'assets', 'projects');
const FONTS_DIR = path.join(ROOT, 'src', 'three', 'fonts');

async function ensureDirs() {
  await fs.mkdir(PORTRAITS_DIR, { recursive: true });
  await fs.mkdir(PROJECTS_DIR, { recursive: true });
  await fs.mkdir(FONTS_DIR, { recursive: true });
}

/**
 * Removes the pure studio white outer background from harish-original.png
 * using border-connected flood fill + torso-collar interior lock +
 * 3-pixel perimeter-only anti-aliased alpha matting and white-halo decontamination.
 * Interior pixels (face, skin, eyes, white shirt & collar, black suit, tie) stay 100% untouched.
 */
async function segmentOriginalPortrait() {
  const inputPath = path.join(ROOT, 'harish-original.png');
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;
  const isBg = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isInteriorProtected = (x, y) => {
    if (y >= 852 && y < 885 && x >= 376 && x <= 704) return true;
    if (y >= 885 && y < 935 && x >= 362 && x <= 718) return true;
    if (y >= 935 && x >= 355 && x <= 725) return true;
    return false;
  };

  const isSeedWhite = (x, y, idx) => {
    if (isInteriorProtected(x, y)) return false;
    const o = idx * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return minC >= 232 && maxC - minC <= 18;
  };

  const pushIfBg = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isSeedWhite(x, y, idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed strictly from outer top, left, and right perimeter edges
  for (let x = 0; x < width; x++) {
    pushIfBg(x, 0);
  }
  for (let y = 0; y < height; y++) {
    pushIfBg(0, y);
    pushIfBg(width - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = (curr - cx) / width;
    if (cx > 0) pushIfBg(cx - 1, cy);
    if (cx + 1 < width) pushIfBg(cx + 1, cy);
    if (cy > 0) pushIfBg(cx, cy - 1);
    if (cy + 1 < height) pushIfBg(cx, cy + 1);
  }

  // Distance mask up to 3 pixels inward from outer background boundary
  const distFromBg = new Uint8Array(total);
  distFromBg.fill(255);
  for (let i = 0; i < total; i++) {
    if (isBg[i]) distFromBg[i] = 0;
  }

  for (let pass = 1; pass <= 3; pass++) {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        if (distFromBg[idx] !== 255) continue;
        if (
          distFromBg[idx - 1] === pass - 1 ||
          distFromBg[idx + 1] === pass - 1 ||
          distFromBg[idx - width] === pass - 1 ||
          distFromBg[idx + width] === pass - 1
        ) {
          distFromBg[idx] = pass;
        }
      }
    }
  }

  const out = Buffer.from(data);
  for (let i = 0; i < total; i++) {
    const x = i % width;
    const y = (i - x) / width;
    const o = i * channels;
    if (isBg[i]) {
      out[o + 3] = 0;
      continue;
    }

    if (isInteriorProtected(x, y)) continue;

    const d = distFromBg[i];
    if (d <= 3) {
      const r = out[o];
      const g = out[o + 1];
      const b = out[o + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const chroma = maxC - minC;

      // Feather neutral bright studio-halo fringe around outer hair and suit jacket
      if (chroma <= 26 && minC >= 96) {
        const normalized = Math.max(0, Math.min(1, (238 - minC) / 142));
        const mult = d === 1 ? 0.52 : d === 2 ? 0.85 : 0.96;
        const softAlpha = Math.max(0, Math.min(1, normalized * mult));
        out[o + 3] = Math.round(softAlpha * 255);

        if (softAlpha > 0.05 && softAlpha < 0.99) {
          out[o] = Math.max(0, Math.min(255, Math.round((r - (1 - softAlpha) * 255) / softAlpha)));
          out[o + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - softAlpha) * 255) / softAlpha)));
          out[o + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - softAlpha) * 255) / softAlpha)));
        }
      } else if (d === 1) {
        // 1px soft antialiasing on ear/skin outer contour without changing RGB tone
        out[o + 3] = 210;
      }
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(PORTRAITS_DIR, 'harish-portrait.png'));

  await sharp(out, { raw: { width, height, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(path.join(PORTRAITS_DIR, 'harish-portrait.webp'));

  await sharp(out, { raw: { width, height, channels: 4 } })
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(PORTRAITS_DIR, 'harish-portrait-800.webp'));

  // Generate smooth anatomical 2.5D grayscale depth map for Three.js vertex displacement & rim lighting
  // Combines geodesic distance-from-silhouette with center-bust/nose elevation profile.
  const depthRaw = Buffer.alloc(total);
  const insideMask = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    insideMask[i] = out[i * 4 + 3] > 24 ? 1 : 0;
  }

  // Approximate Euclidean distance transform (2-pass chamfer 3-4) inside foreground mask
  const INF = 1e6;
  const dist = new Float32Array(total);
  for (let i = 0; i < total; i++) dist[i] = insideMask[i] ? INF : 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (!insideMask[idx]) continue;
      let d = dist[idx];
      d = Math.min(d, dist[idx - 1] + 3);
      d = Math.min(d, dist[idx - width] + 3);
      d = Math.min(d, dist[idx - width - 1] + 4);
      d = Math.min(d, dist[idx - width + 1] + 4);
      dist[idx] = d;
    }
  }
  for (let y = height - 2; y >= 1; y--) {
    for (let x = width - 2; x >= 1; x--) {
      const idx = y * width + x;
      if (!insideMask[idx]) continue;
      let d = dist[idx];
      d = Math.min(d, dist[idx + 1] + 3);
      d = Math.min(d, dist[idx + width] + 3);
      d = Math.min(d, dist[idx + width + 1] + 4);
      d = Math.min(d, dist[idx + width - 1] + 4);
      dist[idx] = d;
    }
  }

  let maxD = 1;
  for (let i = 0; i < total; i++) {
    if (insideMask[i] && dist[i] < INF && dist[i] > maxD) maxD = dist[i];
  }

  for (let y = 0; y < height; y++) {
    const ny = y / height;
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (!insideMask[idx]) {
        depthRaw[idx] = 0;
        continue;
      }
      const nx = x / width;
      const edgeRelief = Math.pow(Math.min(1, dist[idx] / (maxD * 0.65)), 0.72);
      // Gentle nose/cheekbone/upper-chest bust focal protrusion
      const faceCenterDist = Math.hypot((nx - 0.5) * 1.6, (ny - 0.37) * 1.9);
      const faceDome = Math.max(0, 1 - faceCenterDist);
      const chestCenterDist = Math.hypot((nx - 0.5) * 1.35, (ny - 0.88) * 1.5);
      const chestDome = Math.max(0, 1 - chestCenterDist) * 0.82;

      const combined = Math.max(0, Math.min(1, 0.18 + edgeRelief * 0.44 + Math.max(faceDome, chestDome) * 0.38));
      depthRaw[idx] = Math.round(combined * 255);
    }
  }

  // Heavy Gaussian blur removes any chamfer seams so 3D mesh displacement is silky smooth
  await sharp(depthRaw, { raw: { width, height, channels: 1 } })
    .blur(18)
    .resize({ width: 512, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(PORTRAITS_DIR, 'harish-depth.png'));

  // Build 1200x630 Open Graph dark obsidian social preview card
  const portraitForOg = await sharp(out, { raw: { width, height, channels: 4 } })
    .resize({ height: 610 })
    .png()
    .toBuffer();

  const ogTextSvg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="spot" cx="74%" cy="46%" r="48%">
          <stop offset="0%" stop-color="#22262e" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#050505" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#7c8594"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="#050505"/>
      <rect width="1200" height="630" fill="url(#spot)"/>
      <rect x="64" y="64" width="1072" height="502" fill="none" stroke="#e5e7eb" stroke-opacity="0.14"/>
      <text x="102" y="132" fill="#a8adb5" font-family="Arial, sans-serif" font-size="14" letter-spacing="5">ENGINEERING PORTFOLIO · CHENNAI</text>
      <text x="102" y="242" fill="url(#silver)" font-family="Arial Black, sans-serif" font-weight="900" font-size="56" letter-spacing="-1">HARISH SAI</text>
      <text x="102" y="308" fill="url(#silver)" font-family="Arial Black, sans-serif" font-weight="900" font-size="56" letter-spacing="-1">KRISHNAN S</text>
      <text x="102" y="378" fill="#ffffff" font-family="Arial, sans-serif" font-weight="700" font-size="22" letter-spacing="2">BEYOND CODE. BEYOND HARDWARE.</text>
      <text x="102" y="424" fill="#a8adb5" font-family="Arial, sans-serif" font-size="18">AI · Industrial IoT · Spatial Computing · Robotics</text>
      <text x="102" y="518" fill="#e5e7eb" font-family="monospace" font-size="15">harishsuresh9551-stack.github.io/harish-portfolio</text>
    </svg>
  `);

  await sharp(ogTextSvg)
    .composite([{ input: portraitForOg, left: 720, top: 20 }])
    .jpeg({ quality: 90 })
    .toFile(path.join(PORTRAITS_DIR, 'harish-og-preview.jpg'));

  console.log(`Portrait segmented cleanly (${width}x${height}).`);
}

async function copyLocalScreenshot(srcPath, destName) {
  try {
    await fs.access(srcPath);
    await sharp(srcPath)
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(path.join(PROJECTS_DIR, destName));
    console.log(`Saved ${destName} from local artifact.`);
  } catch (err) {
    console.warn(`Skipped ${destName}: ${err.message}`);
  }
}

async function fetchPublicAsset(url, destName, width = 1280) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await sharp(buf)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path.join(PROJECTS_DIR, destName));
    console.log(`Fetched ${destName}`);
  } catch (err) {
    console.warn(`Failed ${destName}: ${err.message}`);
  }
}

/**
 * Extracts embedded JPEG images from lowlateffvoiceact.pdf.pdf and writes the
 * breadboard ESP32-S3 + INMP441 + OLED prototype photograph (largest non-logo photo).
 */
async function extractApexNovaPrototype() {
  const pdfPath = 'C:/Users/suresh/Downloads/lowlateffvoiceact.pdf.pdf';
  try {
    const buf = await fs.readFile(pdfPath);
    const images = [];
    let offset = 0;

    // Scan for raw JPEG streams inside the PDF
    while (offset < buf.length) {
      const start = buf.indexOf(Buffer.from([0xff, 0xd8, 0xff]), offset);
      if (start === -1) break;
      const end = buf.indexOf(Buffer.from([0xff, 0xd9]), start + 3);
      if (end === -1) break;
      const slice = buf.subarray(start, end + 2);
      if (slice.length > 15000) {
        try {
          const meta = await sharp(slice).metadata();
          if ((meta.width ?? 0) >= 400 && (meta.height ?? 0) >= 240) {
            images.push({ slice, meta, bytes: slice.length });
          }
        } catch {
          // ignore non-image marker collisions
        }
      }
      offset = end + 2;
    }

    // Also inspect FlateDecode Image XObjects if needed
    if (images.length === 0) {
      const text = buf.toString('latin1');
      const objMatches = text.matchAll(/<<([^>]*\/Subtype\s*\/Image[^>]*)>>\s*stream\r?\n/g);
      for (const match of objMatches) {
        const dict = match[1];
        const wMatch = dict.match(/\/Width\s+(\d+)/);
        const hMatch = dict.match(/\/Height\s+(\d+)/);
        const w = wMatch ? Number(wMatch[1]) : 0;
        const h = hMatch ? Number(hMatch[1]) : 0;
        if (w < 400 || h < 240) continue;
        const streamStart = match.index + match[0].length;
        const endStream = buf.indexOf(Buffer.from('endstream'), streamStart);
        if (endStream === -1) continue;
        let rawStream = buf.subarray(streamStart, endStream);
        while (rawStream.length > 0 && (rawStream[rawStream.length - 1] === 10 || rawStream[rawStream.length - 1] === 13)) {
          rawStream = rawStream.subarray(0, rawStream.length - 1);
        }
        if (dict.includes('/FlateDecode')) {
          try {
            const inflated = zlib.inflateSync(rawStream);
            const expectedRgb = w * h * 3;
            if (inflated.length === expectedRgb) {
              const webpBuf = await sharp(inflated, { raw: { width: w, height: h, channels: 3 } })
                .webp({ quality: 90 })
                .toBuffer();
              images.push({ slice: webpBuf, meta: { width: w, height: h }, bytes: webpBuf.length, isRgb: true });
            }
          } catch {
            // skip non-standard flate image
          }
        }
      }
    }

    // Choose largest photo (Slide 3 ESP32-S3 breadboard prototype is a landscape photo)
    const landscape = images
      .filter((img) => (img.meta.width ?? 0) > (img.meta.height ?? 0))
      .sort((a, b) => b.bytes - a.bytes);

    const chosen = landscape[0] ?? images.sort((a, b) => b.bytes - a.bytes)[0];
    if (chosen) {
      await sharp(chosen.slice)
        .webp({ quality: 90 })
        .toFile(path.join(PROJECTS_DIR, 'apex-nova-prototype.webp'));
      console.log(`Extracted APEX NOVA prototype image (${chosen.meta.width}x${chosen.meta.height}).`);
    } else {
      console.warn('Could not directly extract raw prototype image stream from SIH PDF.');
    }
  } catch (err) {
    console.warn('APEX NOVA PDF extraction skipped:', err.message);
  }
}

async function fetchThreeFont() {
  const dest = path.join(FONTS_DIR, 'helvetiker_bold.typeface.json');
  try {
    await fs.access(dest);
    return;
  } catch {}
  const url = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/fonts/helvetiker_bold.typeface.json';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Font fetch HTTP ${res.status}`);
  const text = await res.text();
  await fs.writeFile(dest, text, 'utf8');
  console.log('Fetched Three.js helvetiker_bold.typeface.json');
}

async function main() {
  await ensureDirs();
  await fetchThreeFont();
  await segmentOriginalPortrait();

  // Sanitized Min-Sakthi screenshots (public showcase / synthetic fixtures only)
  await copyLocalScreenshot(
    'C:/Users/suresh/Downloads/min_shakthi-main/docs/media/readme/landing-desktop.png',
    'min-shakthi-landing.webp',
  );
  await copyLocalScreenshot(
    'C:/Users/suresh/Downloads/min_shakthi-main/docs/evidence/screenshots/phase7-workspace-overview.png',
    'min-shakthi-overview.webp',
  );
  await copyLocalScreenshot(
    'C:/Users/suresh/Downloads/min_shakthi-main/docs/evidence/screenshots/phase7-energy-usage.png',
    'min-shakthi-usage.webp',
  );

  // Extract SIH26172 breadboard prototype photograph
  await extractApexNovaPrototype();

  // Public GitHub repository screenshots & CAD renders
  await Promise.all([
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/NEXORA-XR/main/docs/screenshots/nexora-headset-m6.png',
      'nexora-headset.webp',
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/NEXORA-XR/main/docs/screenshots/nexora-board-3d.png',
      'nexora-board.webp',
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/NEXORA-XR/main/docs/linkedin_showcase/01_nexora_xr_hero_overview.png',
      'nexora-overview.webp',
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/skillsync/main/docs/screenshots/landing.png',
      'skillsync-landing.webp',
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/aerograsp-x1/main/assets/premium_20261201_221340/isometric.png',
      'aerograsp-iso.webp',
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/aerograsp-x1/main/assets/premium_20261201_221340/front.png',
      'aerograsp-front.webp',
      900,
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/aerograsp-x1/main/assets/premium_20261201_221340/top.png',
      'aerograsp-top.webp',
      900,
    ),
    fetchPublicAsset(
      'https://raw.githubusercontent.com/harishsuresh9551-stack/aerograsp-x1/main/assets/premium_20261201_221340/right.png',
      'aerograsp-right.webp',
      900,
    ),
  ]);

  // Fetch 12 turntable frames from AEROGRASP X1 for interactive 360 SOLIDWORKS CAD exhibition
  const frames = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
  await Promise.all(
    frames.map((frameIdx, seqIdx) => {
      const padded = String(frameIdx).padStart(3, '0');
      return fetchPublicAsset(
        `https://raw.githubusercontent.com/harishsuresh9551-stack/aerograsp-x1/main/renders/Turntable_20261201_203840/Frame_${padded}.png`,
        `aerograsp-turn-${String(seqIdx).padStart(2, '0')}.webp`,
        840,
      );
    }),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
