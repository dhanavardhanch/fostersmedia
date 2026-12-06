/**
 * Lightweight client-side device & network capability check for the Three.js
 * letter portal. Slow phones, constrained networks, and reduced-motion users
 * bypass WebGL entirely and receive an instant still-image hero.
 */

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

export interface PortalCapabilityResult {
  useWebGL: boolean;
  reason: string;
  maxDpr: number;
  particleCount: number;
}

export function detectPortalCapability(): PortalCapabilityResult {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { useWebGL: false, reason: "ssr", maxDpr: 1, particleCount: 0 };
  }

  // Respect OS/browser reduced-motion accessibility setting
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return { useWebGL: false, reason: "reduced-motion", maxDpr: 1, particleCount: 0 };
  }

  const nav = navigator as NavigatorWithHints;
  const conn = nav.connection ?? nav.mozConnection ?? nav.webkitConnection;

  // Respect Data Saver and slow cellular connections
  if (conn?.saveData) {
    return { useWebGL: false, reason: "save-data", maxDpr: 1, particleCount: 0 };
  }
  if (
    conn?.effectiveType &&
    ["slow-2g", "2g", "3g"].includes(conn.effectiveType.toLowerCase())
  ) {
    return { useWebGL: false, reason: `slow-network:${conn.effectiveType}`, maxDpr: 1, particleCount: 0 };
  }

  const isSmallScreen = window.innerWidth < 768;
  const isTouchPhone =
    isSmallScreen &&
    (window.matchMedia?.("(pointer: coarse)").matches || nav.maxTouchPoints > 0);
  const cores = typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 8;
  const memoryGb = typeof nav.deviceMemory === "number" ? nav.deviceMemory : 8;

  // Skip WebGL on budget / older low-RAM or low-core phones
  if (isTouchPhone && (cores <= 4 || memoryGb <= 3)) {
    return { useWebGL: false, reason: "slow-phone-hardware", maxDpr: 1, particleCount: 0 };
  }
  if (memoryGb <= 2 || cores <= 2) {
    return { useWebGL: false, reason: "low-end-device", maxDpr: 1, particleCount: 0 };
  }

  // Confirm WebGL context availability cleanly
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("experimental-webgl");

    if (!gl) {
      return { useWebGL: false, reason: "no-webgl", maxDpr: 1, particleCount: 0 };
    }

    // Check for old low-tier mobile GPUs (e.g., Mali-400, Adreno 3xx/4xx, PowerVR SGX)
    const glCtx = gl as WebGLRenderingContext;
    const dbg = glCtx.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      const renderer = String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "").toLowerCase();
      const slowMobileGpu =
        /mali-4\d\d|mali-t[67]\d\d|adreno \(tm\) [234]\d\d|powervr sgx|tegra [234]/i.test(
          renderer
        );
      if (slowMobileGpu) {
        return { useWebGL: false, reason: "slow-mobile-gpu", maxDpr: 1, particleCount: 0 };
      }
    }

    // Lose probe context immediately so we never leak WebGL contexts
    glCtx.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return { useWebGL: false, reason: "webgl-probe-error", maxDpr: 1, particleCount: 0 };
  }

  return {
    useWebGL: true,
    reason: "capable",
    maxDpr: isSmallScreen ? 1.5 : 1.75,
    particleCount: isSmallScreen ? 48 : 88,
  };
}
