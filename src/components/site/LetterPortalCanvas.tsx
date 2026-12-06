"use client";

import * as React from "react";

export interface OPortalRect {
  /** Normalized 0..1 screen coordinates (top-left origin) for the clickable O hotspot */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

interface LetterPortalCanvasProps {
  /** Mutable ref read directly inside rAF for zero React re-renders during scroll */
  progressRef: React.MutableRefObject<number>;
  /** Mutable ref indicating whether the sticky portal section is in the viewport */
  inViewRef: React.MutableRefObject<boolean>;
  maxDpr: number;
  particleCount: number;
  onReady: () => void;
  onFallback: (reason: string) => void;
  onPortalRect?: (rect: OPortalRect) => void;
}

const BACKPLANE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Backplane inside the letter O portal:
 * - At rest (p = 0): displays the official wolf-in-tuxedo mascot on seamless
 *   terracotta (#CE6551) framed cleanly inside the O aperture like a retro TV screen.
 * - During zoom (p = 0.05 -> 0.30): scales inward and dissolves through a warm
 *   champagne glow straight into the live sunlit Mumbai influencer cafe scene.
 * - At entry (p -> 1): matches the underlying HeroShowreel photo 1:1 with zero edge clamping.
 */
const BACKPLANE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform sampler2D uLogoTex;
  uniform float uHasLogo;
  uniform vec2 uTexAspect;  // x = texAspect, y = planeAspect
  uniform float uProgress;
  uniform float uIsMobile;
  uniform vec2 uFocusUV;    // where the O sits on screen at p=0 (bottom-left UV)
  uniform vec2 uOInnerR;    // UV half-radii of O's inner aperture
  uniform vec2 uPointer;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float texAspect, float planeAspect, float anchorX) {
    vec2 outUv = uv;
    if (planeAspect > texAspect) {
      float scale = texAspect / planeAspect;
      outUv.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = planeAspect / texAspect;
      outUv.x = (uv.x - anchorX) * scale + anchorX;
    }
    return outUv;
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float settle = smoothstep(0.0, 0.85, p);

    // Match HeroShowreel's object-[72%_center] on mobile and object-center on desktop
    float anchorX = mix(0.5, 0.72, uIsMobile);

    // 1. Live full-frame influencer-visit cafe photograph (strictly inside [0, 1] -> zero edge clamp)
    vec2 fullUv = coverUv(vUv, uTexAspect.x, uTexAspect.y, anchorX);
    float fullZoom = mix(1.09, 1.0, settle);
    vec2 fullParallax = -uPointer * 0.010 * (1.0 - settle);
    vec2 cleanFullUv = (fullUv - 0.5) / fullZoom + 0.5 + fullParallax;
    cleanFullUv = clamp(cleanFullUv, vec2(0.002), vec2(0.998));
    vec3 photoCol = texture2D(uTex, cleanFullUv).rgb;

    // 2. Official wolf-in-tuxedo TV screen mapped cleanly inside the letter O at rest (p = 0)
    float shiftT = smoothstep(0.0, 0.42, p);
    vec2 screenOCenter = mix(uFocusUV, vec2(0.5, 0.5), shiftT) + uPointer * 0.009 * (1.0 - shiftT);
    float logoZoom = mix(1.0, 2.35, pow(p, 1.35));
    vec2 halfExtent = max(uOInnerR, vec2(0.005)) * logoZoom;
    vec2 logoUv = (vUv - screenOCenter) / (halfExtent * 2.0) + 0.5;
    logoUv -= uPointer * 0.022 * (1.0 - shiftT);

    vec3 terracottaBase = vec3(0.808, 0.396, 0.318); // exact #CE6551 from logo.png
    vec3 logoCol = terracottaBase;
    if (uHasLogo > 0.5 && logoUv.x > 0.002 && logoUv.x < 0.998 && logoUv.y > 0.002 && logoUv.y < 0.998) {
      logoCol = texture2D(uLogoTex, logoUv).rgb;
    }

    // Subtle dimensional CRT glass inner vignette inside O
    vec2 normInO = (vUv - screenOCenter) / max(halfExtent, vec2(0.005));
    float innerVignette = clamp(1.0 - dot(normInO, normInO) * 0.13, 0.78, 1.0);
    logoCol *= innerVignette;

    // Silky dissolve from wolf-in-tuxedo TV logo -> live sunlit cafe photo during zoom
    float revealPhoto = uHasLogo > 0.5 ? smoothstep(0.05, 0.30, p) : 1.0;
    vec3 col = mix(logoCol, photoCol, revealPhoto);

    // Subtle warm champagne-gold bloom right across the TV-to-reality crossfade peak
    float transitionGlow = uHasLogo > 0.5 ? exp(-pow((p - 0.175) / 0.075, 2.0)) * 0.12 : 0.0;
    col += vec3(0.86, 0.75, 0.61) * transitionGlow;

    // Match HeroShowreel's editorial dark scrims as the portal finishes opening
    float bottomScrim = smoothstep(0.55, 0.0, vUv.y) * 0.88 * smoothstep(0.38, 0.90, p);
    float topScrim = smoothstep(0.65, 1.0, vUv.y) * 0.40 * smoothstep(0.38, 0.90, p);
    float leftScrim = smoothstep(0.75, 0.0, vUv.x) * 0.82 * smoothstep(0.42, 0.92, p);
    float scrim = clamp(max(max(bottomScrim, topScrim), leftScrim), 0.0, 0.92);
    vec3 obsidian = vec3(0.0667, 0.0627, 0.0627); // #111010
    col = mix(col, obsidian, scrim);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const STORY_CARD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STORY_CARD_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uAspect;
  uniform float uTexAspect;
  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = sdRoundedBox(p, vec2(uAspect * 0.5, 0.5), 0.065);
    float alpha = 1.0 - smoothstep(-0.008, 0.008, d);
    if (alpha < 0.01) discard;

    vec2 uv = vUv;
    if (uAspect > uTexAspect) {
      float s = uTexAspect / uAspect;
      uv.y = (uv.y - 0.5) * s + 0.5;
    } else {
      float s = uAspect / uTexAspect;
      uv.x = (uv.x - 0.5) * s + 0.5;
    }
    vec3 col = texture2D(uTex, clamp(uv, 0.002, 0.998)).rgb;

    float border = smoothstep(-0.020, -0.006, d) * alpha;
    col = mix(col, vec3(0.83, 0.745, 0.624), border * 0.45);

    gl_FragColor = vec4(col, alpha * uOpacity);
  }
`;

const BOKEH_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (3.2 / max(-mvPos.z, 0.25)), 1.5, 32.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BOKEH_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uGlobalAlpha;
  varying float vAlpha;
  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 bronze = vec3(0.86, 0.76, 0.62);
    gl_FragColor = vec4(bronze, glow * vAlpha * uGlobalAlpha);
  }
`;

const PORTAL_MASK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Pure analytical SDF super-ellipse shader for the obsidian surround and
 * razor-sharp letter O ring. Individual surrounding letters (F, S, T, E, R, S,
 * M, E, D, I, A) render as separate GPU sprite planes on top so each letter has
 * independent gravity drop-in, mouse repulsion tilt, and scroll-tumble physics.
 */
const PORTAL_MASK_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec2 uResolution;
  uniform vec2 uOCenter;     // bottom-left UV center of O at rest
  uniform vec2 uOInnerR;     // UV half-radii of transparent inner hole of O
  uniform vec2 uOOuterR;     // UV half-radii of outer ring of O
  uniform float uProgress;   // 0 = closed masthead, 1 = flown completely through O
  uniform float uIntroScale; // subtle iris open on initial load
  uniform float uTime;
  uniform vec2 uPointer;     // -1..1
  uniform float uHoverO;     // 0..1 boost when hovering the O portal
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);

    float maskFade = 1.0 - smoothstep(0.76, 0.90, p);
    if (maskFade <= 0.002) discard;

    float shiftT = smoothstep(0.0, 0.42, p);
    vec2 pointerShift = uPointer * 0.009 * (1.0 - shiftT);
    vec2 screenOCenter = mix(uOCenter, vec2(0.5, 0.5), shiftT) + pointerShift;

    float hoverScale = 1.0 + uHoverO * 0.028 * (1.0 - shiftT);
    float intro = mix(uIntroScale, 1.0, shiftT);
    float zoom = mix(1.0, 42.0, pow(p, 2.28)) * hoverScale * intro;

    vec2 sampleUv = (vUv - screenOCenter) / max(zoom, 0.001) + uOCenter;

    vec2 q = sampleUv - uOCenter;
    float expN = 2.42;

    vec2 pi = abs(q) / max(uOInnerR, vec2(0.0001));
    float dInner = pow(pow(pi.x, expN) + pow(pi.y, expN), 1.0 / expN) - 1.0;
    float minInnerPx = min(uOInnerR.x * uResolution.x, uOInnerR.y * uResolution.y) * zoom;
    float aaInner = 1.65 / max(minInnerPx, 1.0);

    vec2 po = abs(q) / max(uOOuterR, vec2(0.0001));
    float dOuter = pow(pow(po.x, expN) + pow(po.y, expN), 1.0 / expN) - 1.0;
    float minOuterPx = min(uOOuterR.x * uResolution.x, uOOuterR.y * uResolution.y) * zoom;
    float aaOuter = 1.65 / max(minOuterPx, 1.0);

    float insideHole = 1.0 - smoothstep(-aaInner, aaInner, dInner);
    float insideOuter = 1.0 - smoothstep(-aaOuter, aaOuter, dOuter);
    float oStroke = clamp(insideOuter - insideHole, 0.0, 1.0);

    // Rich matte obsidian (#111010) with warm aura around O & subtle 35mm film grain
    vec3 obsidian = vec3(0.0667, 0.0627, 0.0627);
    float auraDist = length((vUv - screenOCenter) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0));
    float warmAura = exp(-auraDist * 2.35) * (0.048 + uHoverO * 0.036) * (1.0 - smoothstep(0.25, 0.72, p));
    float grain = (hash(gl_FragCoord.xy * 0.5 + fract(uTime * 0.05)) - 0.5) * 0.016;
    vec3 col = obsidian + vec3(0.81, 0.56, 0.44) * warmAura + grain;

    // Crisp alabaster SDF letter O ring with champagne inner lens shimmer
    float angle = atan(q.y * uResolution.y, q.x * uResolution.x);
    float shimmer = 0.45 + 0.55 * sin(angle * 2.0 - uTime * 0.85 + uPointer.x * 2.2);
    vec3 alabaster = vec3(0.980, 0.973, 0.961);
    vec3 champagne = vec3(0.835, 0.745, 0.620);
    float innerEdge = exp(-max(dInner, 0.0) * 38.0);
    vec3 oColor = mix(alabaster, champagne, clamp(innerEdge * (0.42 + shimmer * 0.36 + uHoverO * 0.25), 0.0, 0.92));
    col = mix(col, oColor, oStroke);

    float outAlpha = (1.0 - insideHole) * maskFade;

    float rimGlow = exp(-abs(dInner) * 52.0) * (0.34 + shimmer * 0.30 + uHoverO * 0.28) * (1.0 - smoothstep(0.48, 0.82, p));
    col = mix(col, champagne, clamp(rimGlow * 0.85, 0.0, 0.9));
    outAlpha = clamp(max(outAlpha, rimGlow * 0.42 * maskFade), 0.0, 1.0);

    gl_FragColor = vec4(col, outAlpha);
  }
`;

interface GlyphLayoutItem {
  char: string;
  isMedia: boolean;
  /** Center X / Y in CSS viewport pixels (top-left origin) */
  cxPx: number;
  cyPx: number;
  /** Width / height of sprite quad in CSS viewport pixels */
  wPx: number;
  hPx: number;
  canvas: HTMLCanvasElement;
  /** Staggered entrance delay in seconds (organic non-linear drop order) */
  introDelay: number;
  /** Starting rotation angle in radians for gravity drop entrance */
  introTilt: number;
  /** Drop distance multiplier in viewport height fraction */
  introDrop: number;
  /** Staggered scroll release point (0..0.16) when falling away */
  fallDelay: number;
  /** Horizontal impulse on scroll tumble (in px fraction of vw) */
  fallVx: number;
  /** Initial subtle upward pop before gravity pulls downward */
  fallPopY: number;
  /** Angular rotation speed/torque during scroll tumble */
  fallSpin: number;
  /** Gentle resting float phase */
  floatPhase: number;
}

interface RuleLayoutItem {
  cxPx: number;
  cyPx: number;
  wPx: number;
  hPx: number;
  side: -1 | 1;
}

interface BuiltKineticLayout {
  glyphs: GlyphLayoutItem[];
  rules: RuleLayoutItem[];
  oCenterUV: [number, number];
  oInnerRUV: [number, number];
  oOuterRUV: [number, number];
  hotspot: OPortalRect;
}

/**
 * Gravity drop with crisp underdamped micro-bounce settle (no generic fade).
 * Returns { offset, rotFactor, alpha } for normalized local time u in [0, 1].
 */
function evalGravityDrop(u: number): { offset: number; rotFactor: number; alpha: number } {
  if (u <= 0) return { offset: 1, rotFactor: 1, alpha: 0 };
  if (u >= 1) return { offset: 0, rotFactor: 0, alpha: 1 };

  // Fast crisp opacity catch right as letter enters frame
  const alpha = Math.min(1, u / 0.18);

  // Phase 1 (0 -> 0.56): accelerate under gravity straight to baseline
  if (u < 0.56) {
    const t = u / 0.56;
    const ease = t * t * (1.12 - 0.12 * t);
    return { offset: 1 - ease, rotFactor: 1 - t * 0.78, alpha };
  }

  // Phase 2 (0.56 -> 1.0): subtle damped architectural settle bounce (NOT cartoonish!)
  const t = (u - 0.56) / 0.44;
  const decay = Math.exp(-t * 5.2);
  const bounce = -Math.sin(t * Math.PI * 2.0) * 0.055 * decay;
  const rotSettle = Math.cos(t * Math.PI * 1.5) * 0.22 * decay;
  return { offset: bounce, rotFactor: rotSettle, alpha: 1 };
}

function resolveDisplayFontFamily(): string {
  if (typeof window === "undefined") return "sans-serif";
  const probe = document.createElement("span");
  probe.className = "font-display";
  probe.style.position = "fixed";
  probe.style.opacity = "0";
  probe.style.pointerEvents = "none";
  probe.textContent = "FOSTERS";
  document.body.appendChild(probe);
  const family = window.getComputedStyle(probe).fontFamily || "Outfit, sans-serif";
  document.body.removeChild(probe);
  return family;
}

/**
 * Extracts the wolf-in-tuxedo portrait screen from /brand/logo.png onto a seamless
 * terracotta (#CE6551) canvas sized to match O's inner aspect ratio (1.42:1).
 */
function buildWolfScreenCanvas(logoImg: HTMLImageElement): HTMLCanvasElement {
  const outW = 680;
  const outH = 480;
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const terraR = 206;
  const terraG = 101;
  const terraB = 81;

  ctx.fillStyle = `rgb(${terraR}, ${terraG}, ${terraB})`;
  ctx.fillRect(0, 0, outW, outH);

  const iw = logoImg.naturalWidth;
  const ih = logoImg.naturalHeight;
  const sx = Math.round(iw * 0.204);
  const sy = Math.round(ih * 0.352);
  const sw = Math.round(iw * 0.488);
  const sh = Math.round(ih * 0.340);

  const tmp = document.createElement("canvas");
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext("2d");
  if (tctx) {
    tctx.drawImage(logoImg, sx, sy, sw, sh, 0, 0, sw, sh);
    try {
      const imgData = tctx.getImageData(0, 0, sw, sh);
      const data = imgData.data;
      for (let y = 0; y < sh; y++) {
        const ny = y / sh;
        for (let x = 0; x < sw; x++) {
          const nx = x / sw;
          const isCornerZone =
            (ny < 0.36 && (nx < 0.24 || nx > 0.76)) ||
            (ny > 0.62 && (nx < 0.20 || nx > 0.84)) ||
            nx < 0.035 ||
            nx > 0.965 ||
            ny < 0.015;
          if (!isCornerZone) continue;

          const idx = (y * sw + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          if (r < 95 && g < 75 && b < 70 && r - b < 35) {
            data[idx] = terraR;
            data[idx + 1] = terraG;
            data[idx + 2] = terraB;
            data[idx + 3] = 255;
          }
        }
      }
      tctx.putImageData(imgData, 0, 0);
    } catch {
      // Ignore readback error if tainted
    }

    const targetH = Math.round(outH * 0.92);
    const targetW = Math.round(targetH * (sw / sh));
    const dx = Math.round((outW - targetW) * 0.5 + outW * 0.035);
    const dy = outH - targetH + 2;
    ctx.drawImage(tmp, 0, 0, sw, sh, dx, dy, targetW, targetH);
  }

  return canvas;
}

function rasterizeGlyph(
  char: string,
  fontPx: number,
  weight: number,
  color: string,
  fontFamily: string,
  texScale: number,
  capH: number
): { canvas: HTMLCanvasElement; wPx: number; hPx: number; advancePx: number } {
  const probe = document.createElement("canvas");
  const pctx = probe.getContext("2d");
  let advancePx = fontPx * 0.65;
  if (pctx) {
    pctx.font = `${weight} ${fontPx}px ${fontFamily}`;
    advancePx = pctx.measureText(char).width;
  }

  const padX = Math.max(8, fontPx * 0.14);
  const padY = Math.max(8, fontPx * 0.18);
  const wPx = advancePx + padX * 2;
  const hPx = capH + padY * 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(16, Math.ceil(wPx * texScale));
  canvas.height = Math.max(16, Math.ceil(hPx * texScale));

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(texScale, texScale);
    ctx.font = `${weight} ${fontPx}px ${fontFamily}`;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    // Subtle top-to-bottom ivory sheen baked into glyph for crisp editorial polish
    const grad = ctx.createLinearGradient(0, padY, 0, padY + capH);
    if (color === "#FAF8F5") {
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(1, "#EDE9E2");
      ctx.fillStyle = grad;
    } else {
      grad.addColorStop(0, "#E0CBAF");
      grad.addColorStop(1, "#C6AC8B");
      ctx.fillStyle = grad;
    }
    ctx.fillText(char, padX, padY + capH);
  }

  return { canvas, wPx, hPx, advancePx };
}

function buildKineticLayout(vw: number, vh: number, dpr: number): BuiltKineticLayout {
  const measureCanvas = document.createElement("canvas");
  const mctx = measureCanvas.getContext("2d");
  const fontFamily = resolveDisplayFontFamily();
  const isMobile = vw < 768;
  const texScale = Math.min(Math.max(dpr, 1.5), 2.25);

  const letters = ["F", "O", "S", "T", "E", "R", "S"];
  const maxWidthRatio = isMobile ? 0.90 : 0.84;
  const maxHeightRatio = isMobile ? 0.22 : 0.34;

  const refSize = 200;
  if (mctx) mctx.font = `600 ${refSize}px ${fontFamily}`;
  const refTracking = refSize * (isMobile ? 0.022 : 0.032);
  const refOWidth = refSize * (isMobile ? 0.92 : 0.96);

  const refWidths = letters.map((ch) =>
    ch === "O" ? refOWidth : mctx ? mctx.measureText(ch).width : refSize * 0.6
  );
  const refTotal =
    refWidths.reduce((acc, w) => acc + w, 0) + refTracking * (letters.length - 1);

  const sizeByWidth = ((vw * maxWidthRatio) / Math.max(refTotal, 1)) * refSize;
  const sizeByHeight = (vh * maxHeightRatio) / 0.72;
  const fontSize = Math.max(36, Math.min(sizeByWidth, sizeByHeight));

  if (mctx) mctx.font = `600 ${fontSize}px ${fontFamily}`;
  const fMetrics = mctx?.measureText("F");
  const capH =
    fMetrics && fMetrics.actualBoundingBoxAscent > fontSize * 0.4
      ? fMetrics.actualBoundingBoxAscent
      : fontSize * 0.715;

  const tracking = fontSize * (isMobile ? 0.022 : 0.032);
  const oWidth = fontSize * (isMobile ? 0.92 : 0.96);
  const widths = letters.map((ch) =>
    ch === "O" ? oWidth : mctx ? mctx.measureText(ch).width : fontSize * 0.6
  );
  const totalW = widths.reduce((acc, w) => acc + w, 0) + tracking * (letters.length - 1);

  const startX = (vw - totalW) * 0.5;
  const capCenterY = vh * (isMobile ? 0.47 : 0.465);
  const baselineY = capCenterY + capH * 0.5;

  // Hand-tuned non-linear choreography so every letter drops & tumbles dynamically
  const fosterChoreo: Record<
    number,
    {
      introDelay: number;
      introTilt: number;
      introDrop: number;
      fallDelay: number;
      fallVx: number;
      fallPopY: number;
      fallSpin: number;
      floatPhase: number;
    }
  > = {
    0: { introDelay: 0.04, introTilt: -0.22, introDrop: 0.34, fallDelay: 0.00, fallVx: -0.42, fallPopY: 0.06, fallSpin: -0.62, floatPhase: 0.3 }, // F
    2: { introDelay: 0.22, introTilt: 0.18, introDrop: 0.42, fallDelay: 0.00, fallVx: 0.62, fallPopY: 0.05, fallSpin: 0.52, floatPhase: 1.4 },   // S
    3: { introDelay: 0.11, introTilt: -0.15, introDrop: 0.38, fallDelay: 0.02, fallVx: 0.68, fallPopY: 0.07, fallSpin: -0.46, floatPhase: 2.5 }, // T
    4: { introDelay: 0.29, introTilt: 0.21, introDrop: 0.46, fallDelay: 0.015, fallVx: 0.74, fallPopY: 0.09, fallSpin: 0.58, floatPhase: 3.6 },  // E
    5: { introDelay: 0.16, introTilt: -0.19, introDrop: 0.40, fallDelay: 0.035, fallVx: 0.80, fallPopY: 0.05, fallSpin: -0.54, floatPhase: 4.4 }, // R
    6: { introDelay: 0.34, introTilt: 0.16, introDrop: 0.44, fallDelay: 0.05, fallVx: 0.86, fallPopY: 0.07, fallSpin: 0.66, floatPhase: 5.5 },   // S
  };

  const glyphs: GlyphLayoutItem[] = [];
  let cursorX = startX;
  let oCenterX = vw * 0.3;

  letters.forEach((ch, idx) => {
    const w = widths[idx];
    if (ch === "O") {
      oCenterX = cursorX + w * 0.5;
    } else {
      const sprite = rasterizeGlyph(ch, fontSize, 600, "#FAF8F5", fontFamily, texScale, capH);
      const c = fosterChoreo[idx];
      glyphs.push({
        char: ch,
        isMedia: false,
        cxPx: cursorX + w * 0.5,
        cyPx: capCenterY,
        wPx: sprite.wPx,
        hPx: sprite.hPx,
        canvas: sprite.canvas,
        ...c,
      });
    }
    cursorX += w + tracking;
  });

  // Tracked champagne-bronze "MEDIA" beneath FOSTERS (each letter tumbles independently too!)
  const mediaLetters = ["M", "E", "D", "I", "A"];
  const mediaSize = Math.max(13, fontSize * (isMobile ? 0.28 : 0.24));
  if (mctx) mctx.font = `400 ${mediaSize}px ${fontFamily}`;
  const mMetrics = mctx?.measureText("M");
  const mediaCapH =
    mMetrics && mMetrics.actualBoundingBoxAscent > mediaSize * 0.4
      ? mMetrics.actualBoundingBoxAscent
      : mediaSize * 0.72;
  const mediaTracking = mediaSize * (isMobile ? 0.52 : 0.72);
  const mediaWidths = mediaLetters.map((ch) =>
    mctx ? mctx.measureText(ch).width : mediaSize * 0.65
  );
  const mediaTotalW =
    mediaWidths.reduce((acc, w) => acc + w, 0) + mediaTracking * (mediaLetters.length - 1);

  let mx = (vw - mediaTotalW) * 0.5;
  const mediaBaselineY = baselineY + capH * (isMobile ? 0.46 : 0.40);
  const mediaCenterY = mediaBaselineY - mediaCapH * 0.5;

  const mediaDelays = [0.36, 0.48, 0.41, 0.54, 0.45];
  const mediaTilts = [-0.26, 0.20, -0.18, 0.24, -0.22];
  const mediaFallVx = [-0.18, -0.09, 0.02, 0.11, 0.20];

  mediaLetters.forEach((ch, idx) => {
    const mw = mediaWidths[idx];
    const sprite = rasterizeGlyph(ch, mediaSize, 400, "#D4BE9F", fontFamily, texScale, mediaCapH);
    glyphs.push({
      char: ch,
      isMedia: true,
      cxPx: mx + mw * 0.5,
      cyPx: mediaCenterY,
      wPx: sprite.wPx,
      hPx: sprite.hPx,
      canvas: sprite.canvas,
      introDelay: mediaDelays[idx],
      introTilt: mediaTilts[idx],
      introDrop: 0.20 + (idx % 2) * 0.06,
      fallDelay: 0.01 + idx * 0.018,
      fallVx: mediaFallVx[idx],
      fallPopY: 0.03,
      fallSpin: (idx % 2 === 0 ? -1 : 1) * (0.48 + idx * 0.09),
      floatPhase: 0.8 + idx * 1.15,
    });
    mx += mw + mediaTracking;
  });

  // Flanking horizontal hairlines next to MEDIA on desktop
  const rules: RuleLayoutItem[] = [];
  if (!isMobile) {
    const lineGap = mediaSize * 0.9;
    const lineY = mediaBaselineY - mediaSize * 0.34;
    const lineLen = Math.max(24, (totalW - mediaTotalW) * 0.5 - lineGap);
    rules.push(
      { cxPx: startX + lineLen * 0.5, cyPx: lineY, wPx: lineLen, hPx: 1.25, side: -1 },
      { cxPx: startX + totalW - lineLen * 0.5, cyPx: lineY, wPx: lineLen, hPx: 1.25, side: 1 }
    );
  }

  const outerRx = oWidth * 0.50;
  const outerRy = capH * 0.525;
  const strokePx = Math.max(4, capH * 0.165);
  const innerRx = Math.max(6, outerRx - strokePx);
  const innerRy = Math.max(6, outerRy - strokePx);

  return {
    glyphs,
    rules,
    oCenterUV: [oCenterX / vw, 1.0 - capCenterY / vh],
    oOuterRUV: [outerRx / vw, outerRy / vh],
    oInnerRUV: [innerRx / vw, innerRy / vh],
    hotspot: {
      cx: oCenterX / vw,
      cy: capCenterY / vh,
      rx: outerRx / vw,
      ry: outerRy / vh,
    },
  };
}

export function LetterPortalCanvas({
  progressRef,
  inViewRef,
  maxDpr,
  particleCount,
  onReady,
  onFallback,
  onPortalRect,
}: LetterPortalCanvasProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const hoverORef = React.useRef(0);
  const hoverTargetRef = React.useRef(0);
  const callbacksRef = React.useRef({ onReady, onFallback, onPortalRect });
  callbacksRef.current = { onReady, onFallback, onPortalRect };

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFns: Array<() => void> = [];

    async function init() {
      const THREE = await import("three");
      if (disposed || !host) return;

      const loadLogoImage = () =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const img = new window.Image();
          img.decoding = "async";
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = "/brand/logo.png";
        });

      const [, logoImg] = await Promise.all([
        document.fonts
          ? Promise.race([
              Promise.all([
                document.fonts.load('600 120px "Outfit"').catch(() => undefined),
                document.fonts.load('400 32px "Outfit"').catch(() => undefined),
                document.fonts.ready,
              ]),
              new Promise((resolve) => window.setTimeout(resolve, 1200)),
            ]).catch(() => undefined)
          : Promise.resolve(),
        Promise.race([
          loadLogoImage(),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1500)),
        ]),
      ]);
      if (disposed || !host) return;

      let vw = Math.max(host.clientWidth, 1);
      let vh = Math.max(host.clientHeight, 1);
      let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        });
      } catch {
        callbacksRef.current.onFallback("renderer-init-failed");
        return;
      }

      renderer.setPixelRatio(dpr);
      renderer.setSize(vw, vh, false);
      renderer.setClearColor(0x111010, 1);
      renderer.autoClear = false;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const domEl = renderer.domElement;
      domEl.style.width = "100%";
      domEl.style.height = "100%";
      domEl.style.display = "block";
      host.appendChild(domEl);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        callbacksRef.current.onFallback("webgl-context-lost");
      };
      domEl.addEventListener("webglcontextlost", handleContextLost, false);

      // --- 1. 3D INTERIOR PORTAL SCENE ---
      const scene3D = new THREE.Scene();
      const camera3D = new THREE.PerspectiveCamera(42, vw / vh, 0.1, 20);
      camera3D.position.set(0, 0, 2.6);

      const texturesToDispose: Array<InstanceType<typeof THREE.Texture>> = [];
      const geometriesToDispose: Array<InstanceType<typeof THREE.BufferGeometry>> = [];
      const materialsToDispose: Array<InstanceType<typeof THREE.Material>> = [];

      const loader = new THREE.TextureLoader();

      const loadPhoto = (url: string, onLoad?: (tex: InstanceType<typeof THREE.Texture>) => void) => {
        const tex = loader.load(url, (loaded) => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.NoColorSpace;
          loaded.minFilter = THREE.LinearFilter;
          loaded.magFilter = THREE.LinearFilter;
          loaded.generateMipmaps = false;
          onLoad?.(loaded);
        });
        tex.colorSpace = THREE.NoColorSpace;
        texturesToDispose.push(tex);
        return tex;
      };

      let layout = buildKineticLayout(vw, vh, dpr);
      callbacksRef.current.onPortalRect?.(layout.hotspot);

      let logoTex: InstanceType<typeof THREE.CanvasTexture> | null = null;
      if (logoImg && logoImg.naturalWidth > 0) {
        const wolfCanvas = buildWolfScreenCanvas(logoImg);
        logoTex = new THREE.CanvasTexture(wolfCanvas);
        logoTex.colorSpace = THREE.NoColorSpace;
        logoTex.minFilter = THREE.LinearFilter;
        logoTex.magFilter = THREE.LinearFilter;
        logoTex.generateMipmaps = false;
        texturesToDispose.push(logoTex);
      }

      const backUniforms = {
        uTex: { value: null as InstanceType<typeof THREE.Texture> | null },
        uLogoTex: { value: logoTex },
        uHasLogo: { value: logoTex ? 1.0 : 0.0 },
        uTexAspect: { value: new THREE.Vector2(16 / 9, vw / vh) },
        uProgress: { value: progressRef.current },
        uIsMobile: { value: vw < 640 ? 1.0 : 0.0 },
        uFocusUV: { value: new THREE.Vector2(layout.oCenterUV[0], layout.oCenterUV[1]) },
        uOInnerR: { value: new THREE.Vector2(layout.oInnerRUV[0], layout.oInnerRUV[1]) },
        uPointer: { value: new THREE.Vector2(0, 0) },
      };

      let heroLoaded = false;
      const heroTex = loadPhoto("/images/hero-visit.jpg", (t) => {
        const img = t.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth && img.naturalHeight) {
          backUniforms.uTexAspect.value.x = img.naturalWidth / img.naturalHeight;
        }
        heroLoaded = true;
        callbacksRef.current.onReady();
      });
      backUniforms.uTex.value = heroTex;

      const backZ = -1.8;
      const computeBackSize = (aspect: number) => {
        const dist = 2.6 - backZ;
        const h = 2 * Math.tan(THREE.MathUtils.degToRad(42 / 2)) * dist;
        return { w: h * aspect, h };
      };
      const initBack = computeBackSize(vw / vh);
      const backGeo = new THREE.PlaneGeometry(1, 1);
      geometriesToDispose.push(backGeo);
      const backMat = new THREE.ShaderMaterial({
        vertexShader: BACKPLANE_VERTEX,
        fragmentShader: BACKPLANE_FRAGMENT,
        uniforms: backUniforms,
        depthWrite: false,
      });
      materialsToDispose.push(backMat);
      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.position.set(0, 0, backZ);
      backMesh.scale.set(initBack.w * 1.02, initBack.h * 1.02, 1);
      scene3D.add(backMesh);

      // Floating peripheral Instagram Story preview cards pushed wide so creator's face stays 100% clear
      const cardSpecs = [
        { url: "/images/work-boutique.jpg", basePos: [-1.42, 0.30, -0.58] as const, rot: [0.04, 0.24, -0.05] as const, drift: [-1.35, 0.32] as const },
        { url: "/images/work-event.jpg", basePos: [1.55, -0.28, -0.66] as const, rot: [-0.03, -0.22, 0.04] as const, drift: [1.45, -0.26] as const },
        { url: "/images/work-coffee.jpg", basePos: [1.48, 0.66, -1.02] as const, rot: [0.05, -0.18, 0.06] as const, drift: [1.25, 0.58] as const },
      ];
      const cardGeo = new THREE.PlaneGeometry(0.50, 0.68);
      geometriesToDispose.push(cardGeo);

      const storyCards = cardSpecs.map((spec) => {
        const cardUniforms = {
          uTex: { value: null as InstanceType<typeof THREE.Texture> | null },
          uOpacity: { value: 0.0 },
          uAspect: { value: 0.74 },
          uTexAspect: { value: 16 / 9 },
        };
        cardUniforms.uTex.value = loadPhoto(spec.url, (t) => {
          const img = t.image as HTMLImageElement | undefined;
          if (img && img.naturalWidth && img.naturalHeight) {
            cardUniforms.uTexAspect.value = img.naturalWidth / img.naturalHeight;
          }
        });
        const mat = new THREE.ShaderMaterial({
          vertexShader: STORY_CARD_VERTEX,
          fragmentShader: STORY_CARD_FRAGMENT,
          uniforms: cardUniforms,
          transparent: true,
          depthWrite: false,
        });
        materialsToDispose.push(mat);
        const mesh = new THREE.Mesh(cardGeo, mat);
        mesh.position.set(spec.basePos[0], spec.basePos[1], spec.basePos[2]);
        mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
        scene3D.add(mesh);
        return { mesh, uniforms: cardUniforms, spec };
      });

      // 3 Concentric champagne-bronze 3D lens aperture rings trailing inside the tunnel
      const ringGeo = new THREE.RingGeometry(0.985, 1.0, 72);
      geometriesToDispose.push(ringGeo);
      const tunnelRings = [0.25, 0.62, 1.02].map((depth, idx) => {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xd4be9f,
          transparent: true,
          opacity: 0.16 - idx * 0.035,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        materialsToDispose.push(mat);
        const mesh = new THREE.Mesh(ringGeo, mat);
        mesh.position.set(0, 0, -depth);
        scene3D.add(mesh);
        return { mesh, mat, depth, baseOpacity: 0.22 - idx * 0.05 };
      });

      // Warm champagne bokeh dust motes in 3D space
      const positions = new Float32Array(particleCount * 3);
      const sizes = new Float32Array(particleCount);
      const alphas = new Float32Array(particleCount);
      const speeds = new Float32Array(particleCount);

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 4.2;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 2.8;
        positions[i * 3 + 2] = -Math.random() * 2.2 + 0.55;
        sizes[i] = 4 + Math.random() * 14;
        alphas[i] = 0.14 + Math.random() * 0.36;
        speeds[i] = 0.06 + Math.random() * 0.14;
      }

      const bokehGeo = new THREE.BufferGeometry();
      bokehGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      bokehGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      bokehGeo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
      geometriesToDispose.push(bokehGeo);

      const bokehUniforms = {
        uPixelRatio: { value: dpr },
        uGlobalAlpha: { value: 0.7 },
      };
      const bokehMat = new THREE.ShaderMaterial({
        vertexShader: BOKEH_VERTEX,
        fragmentShader: BOKEH_FRAGMENT,
        uniforms: bokehUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      materialsToDispose.push(bokehMat);
      const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
      scene3D.add(bokehPoints);

      // --- 2. ORTHOGRAPHIC SDF OBSIDIAN + LETTER O MASK ---
      const sceneMask = new THREE.Scene();
      const cameraMask = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const maskUniforms = {
        uResolution: { value: new THREE.Vector2(vw * dpr, vh * dpr) },
        uOCenter: { value: new THREE.Vector2(layout.oCenterUV[0], layout.oCenterUV[1]) },
        uOInnerR: { value: new THREE.Vector2(layout.oInnerRUV[0], layout.oInnerRUV[1]) },
        uOOuterR: { value: new THREE.Vector2(layout.oOuterRUV[0], layout.oOuterRUV[1]) },
        uProgress: { value: progressRef.current },
        uIntroScale: { value: 1.0 },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uHoverO: { value: 0 },
      };

      const maskGeo = new THREE.PlaneGeometry(2, 2);
      geometriesToDispose.push(maskGeo);
      const maskMat = new THREE.ShaderMaterial({
        vertexShader: PORTAL_MASK_VERTEX,
        fragmentShader: PORTAL_MASK_FRAGMENT,
        uniforms: maskUniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      materialsToDispose.push(maskMat);
      const maskMesh = new THREE.Mesh(maskGeo, maskMat);
      maskMesh.renderOrder = 1;
      sceneMask.add(maskMesh);

      // --- 3. PIXEL-SPACE ORTHOGRAPHIC KINETIC GLYPH SCENE ---
      const sceneGlyphs = new THREE.Scene();
      const cameraGlyphs = new THREE.OrthographicCamera(0, vw, vh, 0, -10, 10);
      const unitQuadGeo = new THREE.PlaneGeometry(1, 1);
      geometriesToDispose.push(unitQuadGeo);

      interface GlyphRuntime {
        item: GlyphLayoutItem;
        mesh: InstanceType<typeof THREE.Mesh>;
        mat: InstanceType<typeof THREE.MeshBasicMaterial>;
        tex: InstanceType<typeof THREE.CanvasTexture>;
        repelX: number;
        repelY: number;
        repelRot: number;
      }
      interface RuleRuntime {
        item: RuleLayoutItem;
        mesh: InstanceType<typeof THREE.Mesh>;
        mat: InstanceType<typeof THREE.MeshBasicMaterial>;
      }

      let glyphRuntimes: GlyphRuntime[] = [];
      let ruleRuntimes: RuleRuntime[] = [];

      const disposeGlyphs = () => {
        glyphRuntimes.forEach((g) => {
          sceneGlyphs.remove(g.mesh);
          g.tex.dispose();
          g.mat.dispose();
        });
        ruleRuntimes.forEach((r) => {
          sceneGlyphs.remove(r.mesh);
          r.mat.dispose();
        });
        glyphRuntimes = [];
        ruleRuntimes = [];
      };

      const mountGlyphs = (nextLayout: BuiltKineticLayout) => {
        disposeGlyphs();
        glyphRuntimes = nextLayout.glyphs.map((item) => {
          const tex = new THREE.CanvasTexture(item.canvas);
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          const mat = new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 1,
            depthTest: false,
            depthWrite: false,
          });
          const mesh = new THREE.Mesh(unitQuadGeo, mat);
          mesh.scale.set(item.wPx, item.hPx, 1);
          mesh.renderOrder = 10;
          sceneGlyphs.add(mesh);
          return { item, mesh, mat, tex, repelX: 0, repelY: 0, repelRot: 0 };
        });

        ruleRuntimes = nextLayout.rules.map((item) => {
          const mat = new THREE.MeshBasicMaterial({
            color: 0xd4be9f,
            transparent: true,
            opacity: 0.34,
            depthTest: false,
            depthWrite: false,
          });
          const mesh = new THREE.Mesh(unitQuadGeo, mat);
          mesh.scale.set(item.wPx, item.hPx, 1);
          mesh.renderOrder = 9;
          sceneGlyphs.add(mesh);
          return { item, mesh, mat };
        });
      };

      mountGlyphs(layout);

      // Desktop mouse tracking for parallax + magnetic glyph tilt repulsion
      const pointerTarget = { x: 0, y: 0 };
      const pointerCurrent = { x: 0, y: 0 };
      const mousePx = { x: -9999, y: -9999, active: false };
      let currentHotspot = layout.hotspot;

      const handlePointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const rect = host.getBoundingClientRect();
        mousePx.x = e.clientX - rect.left;
        mousePx.y = e.clientY - rect.top;
        mousePx.active = true;

        pointerTarget.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        pointerTarget.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);

        const ux = e.clientX / Math.max(window.innerWidth, 1);
        const uy = e.clientY / Math.max(window.innerHeight, 1);
        const dx = (ux - currentHotspot.cx) / Math.max(currentHotspot.rx * 1.15, 0.01);
        const dy = (uy - currentHotspot.cy) / Math.max(currentHotspot.ry * 1.15, 0.01);
        hoverTargetRef.current = dx * dx + dy * dy <= 1.0 && progressRef.current < 0.25 ? 1 : 0;
      };
      const handlePointerLeave = () => {
        mousePx.active = false;
        hoverTargetRef.current = 0;
      };
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });

      let resizeTimer = 0;
      const handleResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          if (disposed || !host) return;
          vw = Math.max(host.clientWidth, 1);
          vh = Math.max(host.clientHeight, 1);
          dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

          renderer.setPixelRatio(dpr);
          renderer.setSize(vw, vh, false);

          camera3D.aspect = vw / vh;
          camera3D.updateProjectionMatrix();

          cameraGlyphs.left = 0;
          cameraGlyphs.right = vw;
          cameraGlyphs.top = vh;
          cameraGlyphs.bottom = 0;
          cameraGlyphs.updateProjectionMatrix();

          const nextBack = computeBackSize(vw / vh);
          backMesh.scale.set(nextBack.w * 1.02, nextBack.h * 1.02, 1);
          backUniforms.uTexAspect.value.y = vw / vh;
          backUniforms.uIsMobile.value = vw < 640 ? 1.0 : 0.0;

          layout = buildKineticLayout(vw, vh, dpr);
          currentHotspot = layout.hotspot;
          callbacksRef.current.onPortalRect?.(layout.hotspot);
          mountGlyphs(layout);

          maskUniforms.uResolution.value.set(vw * dpr, vh * dpr);
          maskUniforms.uOCenter.value.set(layout.oCenterUV[0], layout.oCenterUV[1]);
          maskUniforms.uOInnerR.value.set(layout.oInnerRUV[0], layout.oInnerRUV[1]);
          maskUniforms.uOOuterR.value.set(layout.oOuterRUV[0], layout.oOuterRUV[1]);
          backUniforms.uFocusUV.value.set(layout.oCenterUV[0], layout.oCenterUV[1]);
          backUniforms.uOInnerR.value.set(layout.oInnerRUV[0], layout.oInnerRUV[1]);
          bokehUniforms.uPixelRatio.value = dpr;
        }, 110);
      };
      window.addEventListener("resize", handleResize, { passive: true });

      if (heroLoaded) callbacksRef.current.onReady();

      const isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches;
      let slowFrames = 0;
      let checkedFrames = 0;
      let lastTime = performance.now();
      const startTime = lastTime;
      let smoothedProgress = progressRef.current;

      const tick = (now: number) => {
        if (disposed) return;
        rafId = window.requestAnimationFrame(tick);

        if (document.hidden || !inViewRef.current) {
          lastTime = now;
          return;
        }

        const dtMs = Math.min(now - lastTime, 100);
        lastTime = now;

        if (isTouchDevice && checkedFrames < 45 && heroLoaded) {
          checkedFrames++;
          if (dtMs > 62) slowFrames++;
          if (checkedFrames === 45 && slowFrames >= 24) {
            callbacksRef.current.onFallback("low-fps-watchdog");
            return;
          }
        }

        const elapsed = (now - startTime) * 0.001;
        const targetP = Math.max(0, Math.min(1, progressRef.current));
        smoothedProgress += (targetP - smoothedProgress) * (dtMs > 30 ? 0.36 : 0.22);
        if (Math.abs(targetP - smoothedProgress) < 0.0006) smoothedProgress = targetP;

        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.065;
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.065;
        hoverORef.current += (hoverTargetRef.current - hoverORef.current) * 0.1;

        const p = smoothedProgress;

        // Subtle iris pop-in on the wolf O aperture over the first 0.65s
        const oIntroT = Math.min(1, elapsed / 0.65);
        const oIntroEase = 1 - Math.pow(1 - oIntroT, 3);
        maskUniforms.uIntroScale.value = 0.84 + 0.16 * oIntroEase;

        // Advance 3D camera forward during tunnel plunge
        camera3D.position.x = pointerCurrent.x * 0.06 * (1 - p);
        camera3D.position.y = pointerCurrent.y * 0.04 * (1 - p);
        camera3D.position.z = 2.6 - Math.pow(p, 1.35) * 1.15;
        camera3D.lookAt(0, 0, -1.8);

        const liveDist = camera3D.position.z - backZ;
        const liveH = 2 * Math.tan(THREE.MathUtils.degToRad(42 / 2)) * liveDist;
        backMesh.scale.set(liveH * camera3D.aspect * 1.02, liveH * 1.02, 1);

        // Peripheral Story cards glide around the far edges mid-zoom
        const isWide = camera3D.aspect > 1.05;
        const cardEnvelope =
          isWide
            ? Math.sin(Math.min(1, Math.max(0, (p - 0.14) / 0.56)) * Math.PI) * 0.42
            : 0;
        storyCards.forEach(({ mesh, uniforms, spec }, i) => {
          uniforms.uOpacity.value = cardEnvelope;
          mesh.visible = cardEnvelope > 0.01;
          if (mesh.visible) {
            const spread = Math.pow(p, 1.45);
            mesh.position.x = spec.basePos[0] * (1 + spread * 0.65) + spec.drift[0] * spread;
            mesh.position.y =
              spec.basePos[1] +
              spec.drift[1] * spread +
              Math.sin(elapsed * 0.9 + i * 1.7) * 0.035;
            mesh.position.z = spec.basePos[2] + spread * 1.45;
          }
        });

        // Concentric 3D champagne lens rings
        const ringFade =
          Math.max(0, 1 - Math.max(0, (p - 0.52) / 0.28)) *
          Math.min(1, p * 4.5 + 0.28);
        const shiftT = Math.min(1, p / 0.42);
        const ringWorldX = (maskUniforms.uOCenter.value.x - 0.5) * 2.1 * (1 - shiftT);
        const ringWorldY = (maskUniforms.uOCenter.value.y - 0.5) * 1.4 * (1 - shiftT);
        tunnelRings.forEach(({ mesh, mat, depth, baseOpacity }) => {
          const z = -depth + Math.pow(p, 1.55) * 3.1;
          mesh.visible = z < camera3D.position.z - 0.15 && ringFade > 0.008;
          if (mesh.visible) {
            const s = 0.26 + Math.pow(p, 1.9) * 3.4;
            mesh.position.set(ringWorldX, ringWorldY, z);
            mesh.scale.set(s * 0.98, s * 1.04, 1);
            mat.opacity = baseOpacity * ringFade;
          }
        });

        // Bokeh particle drift
        const posAttr = bokehGeo.getAttribute("position") as InstanceType<typeof THREE.BufferAttribute>;
        const arr = posAttr.array as Float32Array;
        const dtSec = dtMs * 0.001;
        for (let i = 0; i < particleCount; i++) {
          arr[i * 3 + 1] += speeds[i] * dtSec * 0.45;
          if (arr[i * 3 + 1] > 1.45) arr[i * 3 + 1] = -1.45;
        }
        posAttr.needsUpdate = true;
        bokehPoints.position.z = Math.pow(p, 1.35) * 1.1;
        bokehUniforms.uGlobalAlpha.value = Math.max(0, (1 - Math.pow(p, 2.2)) * 0.72);

        // Update individual kinetic glyphs (gravity drop-in + ambient hover + scroll tumble!)
        const showGlyphs = p < 0.62;
        const pointerShiftX = pointerCurrent.x * 0.009 * vw * (1 - shiftT);
        const pointerShiftY = pointerCurrent.y * 0.009 * vh * (1 - shiftT);

        for (let i = 0; i < glyphRuntimes.length; i++) {
          const g = glyphRuntimes[i];
          if (!showGlyphs) {
            g.mesh.visible = false;
            continue;
          }

          const it = g.item;
          // 1. Staggered gravity drop-in on page load (skip straight to settled if already scrolled)
          const introDuration = it.isMedia ? 0.68 : 0.82;
          const introU = p > 0.02 ? 1 : (elapsed - it.introDelay) / introDuration;
          const drop = evalGravityDrop(introU);
          const dropY = drop.offset * vh * it.introDrop;

          // 2. Subtle organic living breath once settled
          const breathAmt = introU >= 1 ? Math.max(0, 1 - p * 8) : 0;
          const breathY = Math.sin(elapsed * 1.35 + it.floatPhase) * (it.isMedia ? 1.8 : 2.6) * breathAmt;

          // 3. Magnetic pointer tilt/repulsion near individual letters on desktop
          let targetRx = 0;
          let targetRy = 0;
          let targetRrot = 0;
          if (mousePx.active && p < 0.12 && introU >= 0.85) {
            const dxm = it.cxPx - mousePx.x;
            const dym = it.cyPx - mousePx.y;
            const dist = Math.hypot(dxm, dym);
            const radius = it.isMedia ? 115 : 195;
            if (dist < radius && dist > 1) {
              const force = Math.pow(1 - dist / radius, 2);
              const push = (it.isMedia ? 10 : 18) * force;
              targetRx = (dxm / dist) * push;
              targetRy = -(dym / dist) * push; // Three.js ortho Y is bottom-up
              targetRrot = (dxm / radius) * -0.14 * force;
            }
          }
          g.repelX += (targetRx - g.repelX) * 0.12;
          g.repelY += (targetRy - g.repelY) * 0.12;
          g.repelRot += (targetRrot - g.repelRot) * 0.12;

          // 4. Scroll-driven gravity release, outward scatter & tumble!
          const fallU = Math.max(0, Math.min(1, (p - it.fallDelay) / 0.42));
          const fallX = it.fallVx * vw * Math.pow(fallU, 1.35);
          // Slight upward kick followed by real parabolic gravity plunge downward (ortho Y-)
          const fallY =
            it.fallPopY * vh * Math.sin(Math.min(1, fallU * 2.2) * Math.PI) -
            vh * (it.isMedia ? 0.68 : 0.92) * fallU * fallU;
          const fallRot = it.fallSpin * Math.pow(fallU, 1.45);
          const fallScale = 1 + (it.isMedia ? 0.08 : 0.18) * fallU;
          const fallAlpha = 1 - Math.max(0, Math.min(1, (fallU - 0.52) / 0.44));

          const baseY = vh - it.cyPx; // convert top-left px to bottom-up ortho Y
          g.mesh.position.set(
            it.cxPx + pointerShiftX + g.repelX + fallX,
            baseY + pointerShiftY + dropY + breathY + g.repelY + fallY,
            0
          );
          g.mesh.rotation.z = it.introTilt * drop.rotFactor + g.repelRot + fallRot;
          g.mesh.scale.set(it.wPx * fallScale, it.hPx * fallScale, 1);

          const finalAlpha = drop.alpha * fallAlpha;
          g.mat.opacity = finalAlpha;
          g.mesh.visible = finalAlpha > 0.008;
        }

        // Flanking hairlines draw in horizontally on mount & drop softly on scroll
        const ruleIntro = p > 0.02 ? 1 : Math.max(0, Math.min(1, (elapsed - 0.55) / 0.52));
        const ruleEase = 1 - Math.pow(1 - ruleIntro, 3);
        const ruleFall = Math.max(0, Math.min(1, p / 0.28));
        for (let i = 0; i < ruleRuntimes.length; i++) {
          const r = ruleRuntimes[i];
          const visScale = ruleEase * (1 - ruleFall);
          r.mesh.visible = visScale > 0.01 && showGlyphs;
          if (r.mesh.visible) {
            r.mesh.scale.set(r.item.wPx * visScale, r.item.hPx, 1);
            r.mesh.position.set(
              r.item.cxPx + pointerShiftX + r.item.side * ruleFall * vw * 0.12,
              vh - r.item.cyPx + pointerShiftY - ruleFall * ruleFall * vh * 0.24,
              0
            );
            r.mat.opacity = 0.34 * (1 - ruleFall);
          }
        }

        // Update shader uniforms
        backUniforms.uProgress.value = p;
        backUniforms.uPointer.value.set(pointerCurrent.x, pointerCurrent.y);

        maskUniforms.uProgress.value = p;
        maskUniforms.uTime.value = elapsed;
        maskUniforms.uPointer.value.set(pointerCurrent.x, pointerCurrent.y);
        maskUniforms.uHoverO.value = hoverORef.current;

        // Pass 1: 3D interior portal world (wolf logo -> cafe photo + bokeh + rings + wide Story cards)
        renderer.clear();
        renderer.render(scene3D, camera3D);
        // Pass 2: Obsidian mask + razor-sharp SDF letter O aperture
        renderer.clearDepth();
        if (p < 0.91) {
          renderer.render(sceneMask, cameraMask);
        }
        // Pass 3: Individual kinetic falling/tumbling F-S-T-E-R-S + M-E-D-I-A glyphs
        if (showGlyphs) {
          renderer.clearDepth();
          renderer.render(sceneGlyphs, cameraGlyphs);
        }
      };

      rafId = window.requestAnimationFrame(tick);

      cleanupFns = [
        () => window.cancelAnimationFrame(rafId),
        () => window.clearTimeout(resizeTimer),
        () => window.removeEventListener("pointermove", handlePointerMove),
        () => window.removeEventListener("pointerleave", handlePointerLeave),
        () => window.removeEventListener("resize", handleResize),
        () => domEl.removeEventListener("webglcontextlost", handleContextLost),
        disposeGlyphs,
        () => texturesToDispose.forEach((t) => t.dispose()),
        () => geometriesToDispose.forEach((g) => g.dispose()),
        () => materialsToDispose.forEach((m) => m.dispose()),
        () => renderer.dispose(),
        () => {
          if (domEl.parentNode === host) host.removeChild(domEl);
        },
      ];
    }

    init().catch(() => {
      if (!disposed) callbacksRef.current.onFallback("init-exception");
    });

    return () => {
      disposed = true;
      cleanupFns.forEach((fn) => {
        try {
          fn();
        } catch {
          // Ignore disposal errors during unmount
        }
      });
    };
  }, [maxDpr, particleCount, progressRef, inViewRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden"
    />
  );
}
