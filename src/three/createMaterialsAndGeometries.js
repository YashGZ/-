import * as THREE from "three";

/**
 * Generates a soft radial glow texture on an offscreen canvas
 * so point particles look like luminous bokeh and stars rather than hard squares.
 */
export function createGlowTexture(size = 64) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.25, "rgba(255, 244, 250, 0.85)");
  grad.addColorStop(0.55, "rgba(247, 197, 216, 0.35)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a smooth extruded 3D heart geometry centered at origin.
 */
export function createHeartGeometry(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.35);
  shape.bezierCurveTo(0, 0.68, -0.55, 0.72, -0.55, 0.25);
  shape.bezierCurveTo(-0.55, -0.15, -0.12, -0.42, 0, -0.64);
  shape.bezierCurveTo(0.12, -0.42, 0.55, -0.15, 0.55, 0.25);
  shape.bezierCurveTo(0.55, 0.72, 0, 0.68, 0, 0.35);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06,
  });

  geom.center();
  geom.scale(scale, scale, scale);
  return geom;
}

/**
 * Creates a delicate curved flower petal geometry.
 */
export function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.16, 0.14, 0.18, 0.42, 0, 0.56);
  shape.bezierCurveTo(-0.18, 0.42, -0.16, 0.14, 0, 0);

  const geom = new THREE.ShapeGeometry(shape, 8);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Gentle cup curvature
    const z = Math.sin(y * Math.PI) * 0.045 - Math.abs(x) * 0.12;
    pos.setZ(i, z);
  }
  geom.computeVertexNormals();
  geom.center();
  return geom;
}

/**
 * Creates a butterfly wing shape (right wing, mirror for left).
 */
export function createButterflyWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.18, 0.35, 0.48, 0.38, 0.44, 0.12);
  shape.bezierCurveTo(0.4, -0.02, 0.22, -0.06, 0.16, -0.08);
  shape.bezierCurveTo(0.3, -0.14, 0.32, -0.34, 0.12, -0.34);
  shape.bezierCurveTo(0.03, -0.34, 0.01, -0.16, 0, -0.04);

  const geom = new THREE.ShapeGeometry(shape, 10);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Detects an appropriate visual quality tier based on device & accessibility settings.
 */
export function detectQualityTier() {
  if (typeof window === "undefined") return "medium";

  const reducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches;
  if (reducedMotion) return "low";

  const isMobile = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;

  if (isMobile && (cores <= 4 || memory <= 3)) return "low";
  if (isMobile || cores <= 4) return "medium";
  return "high";
}
