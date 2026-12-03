import * as THREE from "three";
import { canvasMap, seededRandom } from "./scenicMaterials";
import { createGlowTexture } from "./createMaterialsAndGeometries";

export function createOrrery() {
  const root = new THREE.Group();
  const glow = createGlowTexture(96);
  const sphere = new THREE.SphereGeometry(1, 36, 24);
  const orbitMaterial = new THREE.MeshBasicMaterial({
    color: "#c9c2eb", transparent: true, opacity: 0.29, side: THREE.DoubleSide, depthWrite: false,
  });
  const compositions = [
    { x: -5.45, y: 0.60, z: -5.1, r: 1.13, color: "#b8cef4", shade: "#6a8cbe", cloud: "#dfd6f1", tilt: 0.47 },
    { x: 5.98, y: 1.15, z: -6.8, r: 1.56, color: "#e8d8eb", shade: "#8985b9", cloud: "#f4dde7", tilt: -0.40 },
    { x: 4.8, y: -1.73, z: -8.6, r: 0.58, color: "#9ab6e9", shade: "#554f8c", cloud: "#dedbf4", tilt: 0.37 },
  ];
  const planets = compositions.map(({ x, y, z, r, color, shade, cloud, tilt }, i) => {
    const texture = canvasMap(384, (ctx, size) => {
      const random = seededRandom(i * 102 + 383);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, size, size);
      for (let j = 0; j < 145; j++) {
        const top = random() * size;
        const band = 1.1 + random() * 15;
        const stroke = ctx.createLinearGradient(0, top - band, 0, top + band);
        stroke.addColorStop(0, shade + "00");
        stroke.addColorStop(0.5, j % 3 ? shade + "3c" : cloud + "93");
        stroke.addColorStop(1, shade + "00");
        ctx.fillStyle = stroke;
        ctx.fillRect(0, top - band, size, 2 * band);
      }
      for (let j = 0; j < 26; j++) {
        const px = random() * size;
        const py = random() * size;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(3.5, 1);
        const swirl = ctx.createRadialGradient(0, 0, 0, 0, 0, 8);
        swirl.addColorStop(0, j % 3 ? cloud + "87" : shade + "7a");
        swirl.addColorStop(1, shade + "00");
        ctx.fillStyle = swirl;
        ctx.fillRect(-8, -8, 16, 16);
        ctx.restore();
      }
    });
    const planet = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({
      map: texture, roughness: 0.82, metalness: 0.02,
      emissive: shade, emissiveIntensity: 0.20, envMapIntensity: 0.4,
    }));
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    pivot.rotation.set(0.21, -0.24 + i * 0.27, tilt);
    pivot.scale.setScalar(r);
    pivot.add(planet);
    const haze = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color, transparent: true, opacity: 0.27, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    haze.scale.set(3.7, 3.7, 1);
    haze.position.z = -0.45;
    pivot.add(haze);
    if (i !== 2) {
      const rings = [[1.18, 1.27], [1.30, 1.32], [1.365, 1.41], [1.47, 1.49], [1.53, 1.58]];
      for (const [inner, outer] of rings) {
        const dust = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 72), orbitMaterial);
        dust.rotation.x = Math.PI * 0.43;
        pivot.add(dust);
      }
    }
    root.add(pivot);
    return { pivot, planet, y };
  });

  function update(time, portrait) {
    root.scale.x = portrait ? 0.55 : 1;
    root.position.y = portrait ? 0.6 : 0;
    for (const [i, { pivot, planet, y }] of planets.entries()) {
      planet.rotation.y = time * (0.15 - i * 0.025);
      pivot.position.y = y + Math.sin(time * 0.43 + i) * 0.15;
    }
  }

  return { root, update };
}

