export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.35 + aPhase) * 0.14 * uSpread;
    pos.y += cos(uTime * 0.28 + aPhase * 1.3) * 0.16 * uSpread;
    pos.z += sin(uTime * 0.22 + aPhase * 0.7) * 0.22;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aScale * (22.0 / max(-mvPosition.z, 1.0)), 1.4, 4.2);
    gl_Position = projectionMatrix * mvPosition;

    float distFade = smoothstep(14.0, 2.5, -mvPosition.z);
    vAlpha = distFade * (0.32 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.1 + aPhase)));
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.16, dist);
    gl_FragColor = vec4(0.92, 0.94, 0.98, soft * vAlpha);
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
    float beamX = exp(-pow(centered.x * 16.0, 2.0));
    float beamY = smoothstep(0.52, 0.05, abs(centered.y));
    float halo = exp(-dot(centered * vec2(2.4, 2.8), centered * vec2(2.4, 2.8)) * 3.8);
    float pulse = 0.88 + 0.12 * sin(uTime * 1.4);

    float lum = (beamX * beamY * 0.82 + halo * 0.34) * uIntensity * pulse;
    vec3 col = mix(vec3(0.58, 0.62, 0.69), vec3(1.0), clamp(beamX * 0.9, 0.0, 1.0));
    gl_FragColor = vec4(col * lum, clamp(lum, 0.0, 1.0));
  }
`;

/**
 * 2.5D Depth-Displaced Portrait Vertex Shader:
 * Gently displaces vertices along Z using an anatomical grayscale depth map
 * while preserving exact XY proportions (zero facial distortion).
 */
export const PORTRAIT_25D_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uDepthScale;
  uniform float uScroll;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;
    vDepth = depth;

    vec3 pos = position;
    // Controlled 2.5D relief protrusion along camera Z axis
    pos.z += (depth - 0.15) * uDepthScale;

    // Gentle scroll-out particle scatter along periphery as user scrolls into Intro
    float rnd = hash12(uv * 85.0);
    pos.z += uScroll * (0.18 + rnd * 0.45) * (1.1 - depth * 0.5);
    pos.y += uScroll * 0.18;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

/**
 * 2.5D Portrait Fragment Shader:
 * Derives smooth surface normals from the depth map for dynamic studio rim light,
 * subtle shading, and true Z-buffer depth occlusion with 3D metallic typography.
 */
export const PORTRAIT_25D_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform sampler2D uDepthMap;
  uniform float uReveal;
  uniform float uParticleBlend;
  uniform float uScroll;
  uniform vec2 uLightDir;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.08) discard;

    // Smooth bottom vignette fade so suit torso melts seamlessly into #050505
    float bottomFade = smoothstep(0.0, 0.17, vUv.y);
    float scrollFade = 1.0 - smoothstep(0.18, 0.92, uScroll);
    float alpha = tex.a * bottomFade * scrollFade;

    // Radial + bottom-up reveal sweep during Stage 3
    float distCenter = length((vUv - vec2(0.5, 0.37)) * vec2(1.0, 0.85));
    float sweep = smoothstep(distCenter - 0.16, distCenter + 0.05, uReveal * 1.18);

    // Subtle quantized particle transition during reveal & scroll-out
    vec2 cell = floor(vUv * vec2(140.0, 190.0));
    float n = hash21(cell);
    float particleMask = step(n, clamp(sweep * 1.12, 0.0, 1.0));
    float scrollDissolve = 1.0 - smoothstep(0.05, 0.85, uScroll * (0.4 + n * 0.9));

    float combinedAlpha = alpha * mix(sweep, particleMask * sweep, uParticleBlend * 0.85) * scrollDissolve;
    // Alpha threshold ensures clean hardware Z-buffer depth sorting with 3D letters
    if (combinedAlpha < 0.35) discard;

    // Surface normal from anatomical depth map for dynamic studio rim light
    float texel = 0.004;
    float dL = texture2D(uDepthMap, vUv - vec2(texel, 0.0)).r;
    float dR = texture2D(uDepthMap, vUv + vec2(texel, 0.0)).r;
    float dD = texture2D(uDepthMap, vUv - vec2(0.0, texel)).r;
    float dU = texture2D(uDepthMap, vUv + vec2(0.0, texel)).r;
    vec3 normal = normalize(vec3((dL - dR) * 3.2, (dD - dU) * 3.2, 1.0));

    vec3 light = normalize(vec3(uLightDir.x * 0.9, uLightDir.y * 0.7 + 0.35, 1.25));
    float diff = clamp(dot(normal, light), 0.72, 1.08);
    float lighting = mix(0.94, 1.06, (diff - 0.72) / 0.36);

    // Crisp silver rim highlight along outer silhouette & hair crown
    float fresnel = pow(1.0 - max(dot(normal, vec3(0.0, 0.0, 1.0)), 0.0), 2.2);
    float edgeBand = smoothstep(0.16, 0.48, vDepth) * (1.0 - smoothstep(0.50, 0.85, vDepth));
    vec3 studioRim = vec3(0.84, 0.88, 0.95) * fresnel * edgeBand * 0.26;

    // Subtle reveal shimmer along active materialization wavefront
    float edgeWave = smoothstep(0.0, 0.22, sweep) * (1.0 - smoothstep(0.75, 1.0, sweep));
    vec3 lumenEdge = vec3(0.86, 0.90, 0.96) * edgeWave * uParticleBlend * 0.45;

    vec3 finalRgb = clamp(tex.rgb * lighting + studioRim + lumenEdge, 0.0, 1.0);
    gl_FragColor = vec4(finalRgb, combinedAlpha);
  }
`;
