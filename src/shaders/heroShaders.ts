export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  uniform float uScroll;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.25 + aPhase) * 0.11 * uSpread;
    pos.y += cos(uTime * 0.20 + aPhase * 1.3) * 0.13 * uSpread + uScroll * (0.45 + fract(aPhase) * 0.95);
    pos.z += sin(uTime * 0.16 + aPhase * 0.7) * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aScale * (16.5 / max(-mvPosition.z, 1.0)), 1.0, 2.8);
    gl_Position = projectionMatrix * mvPosition;

    float distFade = smoothstep(14.0, 2.5, -mvPosition.z);
    vAlpha = distFade * (0.24 + 0.56 * (0.5 + 0.5 * sin(uTime * 1.1 + aPhase)));
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.15, dist);
    gl_FragColor = vec4(0.95, 0.96, 0.99, soft * vAlpha);
  }
`;

export const SILVER_BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SILVER_BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - vec2(0.5, 0.5);
    float radial = exp(-dot(centered * vec2(2.0, 2.0), centered * vec2(2.0, 2.0)) * 3.4);
    float pulse = 0.92 + 0.08 * sin(uTime * 1.2);

    float lum = radial * 0.18 * uIntensity * pulse;
    vec3 col = mix(vec3(0.45, 0.48, 0.54), vec3(0.90, 0.92, 0.96), clamp(radial, 0.0, 1.0));
    gl_FragColor = vec4(col * lum, clamp(lum, 0.0, 1.0));
  }
`;

/**
 * Monochrome Black-and-White Pixel Mosaic Portrait Shader:
 * Constructs Harish's portrait from ~11,000 crisp square black/white/silver tiles
 * positioned on exact 2.5D depth relief, supporting:
 * - Stage 3 swarming assembly (uGather: 0 -> 1)
 * - Mouse radial repulsion hole & swirl (uMouseWorld / uMouseActive)
 * - Scroll upward scatter explosion (uScroll: 0 -> 1)
 */
export const MOSAIC_PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGather;
  uniform float uScroll;
  uniform vec2 uMouseWorld;
  uniform float uMouseActive;
  uniform float uTileSizePx;
  uniform vec2 uPortraitOrigin;

  attribute vec3 aScatter;
  attribute float aTone;
  attribute float aPhase;

  varying float vTone;
  varying float vAlpha;

  void main() {
    float invG = 1.0 - clamp(uGather, 0.0, 1.0);
    float gatherScatter = invG * invG * (1.25 + 0.7 * fract(aPhase));
    vec3 basePos = position + vec3(uPortraitOrigin, 0.0);

    vec3 pos = basePos + aScatter * gatherScatter * 3.6;

    // Reference upward & outward particle explosion when scrolling down
    float s = clamp(uScroll, 0.0, 1.0);
    float sCurve = pow(s, 0.85);
    pos.x += aScatter.x * sCurve * 1.9;
    pos.y += (abs(aScatter.y) * 1.55 + 1.3 + fract(aPhase * 3.7) * 1.25) * sCurve;
    pos.z += (aScatter.z * 1.5 + 0.6) * sCurve;

    // Soft feathered cursor swirl repulsion (preserves portrait tiles gracefully instead of carving an empty void)
    vec2 toCursor = pos.xy - uMouseWorld;
    float dist = length(toCursor);
    float repRadius = 0.56;
    float falloff = smoothstep(repRadius, 0.0, dist) * uMouseActive * (1.0 - s * 0.45);
    float jitterMask = 0.28 + 0.72 * fract(aPhase * 5.73);
    float repForce = falloff * jitterMask;
    vec2 dir = dist > 0.001 ? normalize(toCursor) : vec2(0.0, 1.0);
    vec2 perp = vec2(-dir.y, dir.x);
    pos.xy += (dir * 0.21 + perp * 0.15 * sin(aPhase * 6.28 + uTime * 2.5)) * repForce;
    pos.z += repForce * 0.34;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float perspective = 6.2 / max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(uTileSizePx * perspective * (1.0 + invG * 0.35 + sCurve * 0.3), 1.5, 24.0);
    gl_Position = projectionMatrix * mvPosition;

    float appear = smoothstep(0.0, 0.22, uGather + s * 0.25);
    float scrollFadeOut = 1.0 - smoothstep(0.55, 1.0, s);

    // Subtle specular boost when swirled or gathering
    vTone = clamp(aTone + repForce * 0.22 + invG * 0.18, 0.0, 1.0);
    vAlpha = appear * scrollFadeOut;
  }
`;

export const MOSAIC_PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vTone;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.02 || vTone < 0.03) discard;

    // Crisp square pixel tile with clean dark 1px mortar seam between cells
    vec2 uv = abs(gl_PointCoord - vec2(0.5));
    float box = max(uv.x, uv.y);
    if (box > 0.42) discard;

    // Pure monochrome silver-white grayscale pixel surface
    float shade = vTone * (1.0 - smoothstep(0.35, 0.42, box) * 0.12);
    vec3 col = vec3(shade * 0.97, shade * 0.99, shade);
    gl_FragColor = vec4(col, vAlpha);
  }
`;

/**
 * Pure Obsidian 2.5D Depth Silhouette Occluder:
 * Writes Harish's 2.5D anatomical silhouette quietly to the hardware Z-buffer
 * behind the pixel tiles & around 3D PORTFOLIO without showing blurry brown skin.
 */
export const PORTRAIT_DEPTH_PROXY_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uDepthScale;
  uniform float uScroll;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;
    vec3 pos = position;
    pos.z += (depth - 0.16) * uDepthScale - 0.035;
    pos.y += uScroll * 0.22;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const PORTRAIT_DEPTH_PROXY_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uScroll;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.45 || uScroll > 0.25) discard;
    gl_FragColor = vec4(0.016, 0.016, 0.024, 1.0 - uScroll * 3.5);
  }
`;
