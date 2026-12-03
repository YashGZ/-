import * as THREE from "three";
import { createGlowTexture } from "./createMaterialsAndGeometries";
import { createHyacinthKit } from "./createHyacinth";
import { createOrrery } from "./createOrrery";
import { canvasMap, seededRandom, facetedStar } from "./scenicMaterials";

const tau = Math.PI * 2;
const meadowModes = new Set(["intro", "opening", "dreamworld", "catchgame", "garden", "bouquet", "finale"]);
const moonModes = new Set(["intro", "opening", "dreamworld", "garden", "finale", "story", "reveal"]);

function makeMoonTexture() {
  return canvasMap(512, (ctx, size) => {
    const random = seededRandom(1204);
    ctx.fillStyle = "#f3f0ff";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 115; i++) {
      const x = random() * size;
      const y = random() * size;
      const radius = 6 + random() * 79;
      const tint = ctx.createRadialGradient(x, y, 0, x, y, radius);
      tint.addColorStop(0, i % 3 ? "#767db428" : "#a59ac155");
      tint.addColorStop(0.65, "#a69cbb14");
      tint.addColorStop(1, "#a69cbb00");
      ctx.fillStyle = tint;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  });
}

export function createScenery(quality) {
  const root = new THREE.Group();
  const low = quality === "low";
  const random = seededRandom(87311);
  const glowMap = createGlowTexture(128);

  const moon = new THREE.Group();
  const lunarBody = new THREE.Mesh(
    new THREE.SphereGeometry(1.37, 36, 22),
    new THREE.MeshBasicMaterial({
      map: makeMoonTexture(), color: "#eae7f5", toneMapped: false,
    })
  );
  lunarBody.rotation.set(-0.18, -0.75, 0.15);
  moon.add(lunarBody);
  const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowMap, color: "#b1caff", blending: THREE.AdditiveBlending,
    opacity: 0.43, depthWrite: false, toneMapped: false,
  }));
  moonHalo.position.z = -0.4;
  moonHalo.scale.set(8.9, 8.9, 1);
  moon.add(moonHalo);
  root.add(moon);

  const clouds = [];
  const loader = new THREE.TextureLoader();
  for (let i = 0; i < 2; i++) {
    const map = loader.load(import.meta.env.BASE_URL + "visuals/cirrus-" + (i + 1) + ".webp");
    map.colorSpace = THREE.SRGBColorSpace;
    for (let j = low ? 1 : 0; j < 3; j++) {
      const sheet = new THREE.Sprite(new THREE.SpriteMaterial({
        map, color: i ? "#c0c8ed" : "#bdcde9", opacity: 0.37,
        depthWrite: false, toneMapped: false,
      }));
      const x = (j - 1) * (i ? 16 : 12) + i * 2;
      sheet.position.set(x, -2.3 + j * 0.85 + i * 1.6, -20 + i * 5);
      sheet.scale.set(20 - i * 5, 8 - i * 2, 1);
      root.add(sheet);
      clouds.push({ sheet, x, phase: j * 1.97 + i * 0.6 });
    }
  }

  const meadow = new THREE.Group();
  const hyacinth = createHyacinthKit(false);
  const count = low ? 10 : 22;
  const transform = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  const blue = hyacinth(true);
  const white = hyacinth(false);
  blue.plant.updateMatrixWorld(true);
  white.plant.updateMatrixWorld(true);
  const batches = new Map();
  const flowers = [];
  const tufts = [];
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const depth = random();
    const variant = i % 3 ? blue : white;
    const parts = [];
    variant.plant.traverse((part) => {
      if (!part.isMesh) return;
      let batch = batches.get(part.material);
      if (!batch) {
        batch = { geometry: part.geometry, material: part.material, total: 0 };
        batches.set(part.material, batch);
      }
      parts.push({ batch, slot: batch.total++, localMatrix: part.matrixWorld.clone(), crown: part.parent === variant.crown });
    });
    flowers.push({
      x: side * (1.95 + random() * 2.6 + depth * 4.3),
      y: -2.5 - depth * 0.55 + random() * 0.18,
      z: 2.20 - depth * 6.2,
      scale: 0.32 + random() * 0.52 + (1 - depth) * 0.45,
      phase: random() * tau,
      bloomAt: -10,
      parts,
    });
  }
  for (const batch of batches.values()) {
    batch.instances = new THREE.InstancedMesh(batch.geometry, batch.material, batch.total);
    batch.instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.instances.frustumCulled = false;
    meadow.add(batch.instances);
  }
  const grass = new THREE.BufferGeometry();
  grass.setAttribute("position", new THREE.Float32BufferAttribute([
    -0.035, 0, 0, 0.035, 0, 0, 0.046, 0.34, 0.085,
    -0.035, 0, 0, 0.046, 0.34, 0.085, -0.01, 0.36, 0.10,
    -0.01, 0.36, 0.10, 0.046, 0.34, 0.085, 0.1, 0.69, 0.29,
  ], 3));
  grass.computeVertexNormals();
  const blades = new THREE.InstancedMesh(grass, new THREE.MeshStandardMaterial({
    color: "#314e64", side: THREE.DoubleSide, roughness: 0.89,
  }), low ? 84 : 210);
  blades.frustumCulled = false;
  for (let i = 0; i < blades.count; i++) {
    const cluster = flowers[i % count];
    tufts.push({
      x: cluster.x + (random() - 0.5) * 1.3, y: cluster.y - 0.02,
      z: cluster.z + (random() - 0.5) * 1.35, height: 0.20 + random() * 0.93,
      angle: random() * tau, phase: random() * tau,
    });
    blades.setColorAt(i, new THREE.Color().setHSL(0.51 + random() * 0.10, 0.25, 0.42 + random() * 0.5));
  }
  meadow.add(blades);
  root.add(meadow);

  const dais = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.LatheGeometry([
      [0, -0.25], [1.65, -0.25], [1.80, -0.23], [1.87, -0.17],
      [1.90, -0.09], [1.88, -0.015], [1.82, 0.025], [0, 0.025],
    ].map(([r, y]) => new THREE.Vector2(r, y)), 80),
    new THREE.MeshPhysicalMaterial({
      color: "#283a63", metalness: 0.38, roughness: 0.36,
      clearcoat: 0.64, clearcoatRoughness: 0.36,
    })
  );
  base.receiveShadow = true;
  dais.add(base);
  const trim = new THREE.MeshStandardMaterial({
    color: "#e5c69c", metalness: 0.8, roughness: 0.29,
  });
  for (const [radius, y, width] of [[1.885,-0.086,0.013],[1.810,0.024,0.010],[1.51,0.027,0.006]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, width, 6, 80), trim);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    dais.add(ring);
  }
  const occlusion = new THREE.Mesh(
    new THREE.PlaneGeometry(2.85, 2.85),
    new THREE.MeshBasicMaterial({ map: glowMap, color: "#111831", transparent: true, opacity: 0.80, depthWrite: false }),
  );
  occlusion.rotation.x = -Math.PI / 2;
  occlusion.position.y = 0.036;
  dais.add(occlusion);
  root.add(dais);

  const constellation = new THREE.Group();
  const arcPositions = [];
  const charmGeometry = facetedStar(0.17, 4, 0.32);
  const charmMaterial = new THREE.MeshStandardMaterial({
    color: "#edcda1", roughness: 0.28, metalness: 0.58,
    emissive: "#b37f48", emissiveIntensity: 0.18,
  });
  const charms = [];
  for (let i = 0; i < 14; i++) {
    const angle = i / 14 * tau;
    const node = new THREE.Vector3(Math.cos(angle) * 3.05, Math.sin(angle) * 1.42, Math.sin(angle) * 1.3);
    arcPositions.push(node);
    if (i % 2) continue;
    const charm = new THREE.Mesh(charmGeometry, charmMaterial);
    charm.position.copy(node);
    charm.scale.setScalar(i % 4 ? 0.7 : 1);
    constellation.add(charm);
    charms.push(charm);
  }
  constellation.add(new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(arcPositions, true).getPoints(100).slice(0, -1)),
    new THREE.LineBasicMaterial({ color: "#d0b7a4", transparent: true, opacity: 0.25 })
  ));
  root.add(constellation);
  let orrery;
  let lastTime = 0;

  function bloom(index) {
    const side = index % 2;
    for (const [i, flower] of flowers.entries()) {
      if (i % 2 === side && Math.floor(i / 2) % 3 === Math.floor(index / 2) % 3) {
        flower.bloomAt = lastTime + Math.floor(i / 2) * 0.024;
      }
    }
  }

  function update(elapsed, mode, portrait, gift, reducedMotion) {
    const time = reducedMotion ? 0 : elapsed;
    lastTime = elapsed;
    moon.visible = moonModes.has(mode);
    const welcome = mode === "intro" || mode === "opening";
    moon.position.set(
      portrait ? (welcome ? 4.1 : mode === "dreamworld" ? 3.15 : 4.18) : (welcome ? 4.7 : mode === "finale" ? 6.7 : 7.0),
      welcome ? (portrait ? 4.3 : 3.64) : (mode === "dreamworld" ? 2.80 : 4.25),
      -17
    );
    moon.scale.setScalar(welcome ? 0.87 : 1.3);
    for (const cloud of clouds) {
      cloud.sheet.position.x = cloud.x + Math.sin(time * 0.08 + cloud.phase) * 1.7;
    }

    meadow.visible = meadowModes.has(mode);
    meadow.position.y = welcome ? -0.76 : portrait ? -0.36 : -0.08;
    meadow.scale.x = portrait ? 0.66 : welcome ? 1.29 : 1;
    if (meadow.visible) {
      for (const flower of flowers) {
        transform.position.set(flower.x, flower.y, flower.z);
        transform.rotation.set(Math.sin(time * 1.05 + flower.phase) * 0.095, flower.phase, Math.cos(time * 0.81 + flower.phase) * 0.12);
        transform.scale.setScalar(flower.scale);
        transform.updateMatrix();
        for (const part of flower.parts) {
          matrix.copy(part.localMatrix);
          if (part.crown && !reducedMotion && mode === "garden") {
            const expand = 0.62 * Math.sin(Math.PI * THREE.MathUtils.clamp((elapsed - flower.bloomAt) / 1.55, 0, 1));
            matrix.elements[0] *= 1 + expand;
            matrix.elements[5] *= 1 + expand * 0.19;
            matrix.elements[10] *= 1 + expand;
          }
          part.batch.instances.setMatrixAt(part.slot, matrix.premultiply(transform.matrix));
        }
      }
      for (const batch of batches.values()) batch.instances.instanceMatrix.needsUpdate = true;
      for (const [i, grass] of tufts.entries()) {
        transform.position.set(grass.x, grass.y, grass.z);
        transform.rotation.set(Math.sin(time * 0.95 + grass.phase) * 0.19, grass.angle, Math.cos(time * 0.83 + grass.phase) * 0.11);
        transform.scale.set(1, grass.height, 1);
        transform.updateMatrix();
        blades.setMatrixAt(i, transform.matrix);
      }
      blades.instanceMatrix.needsUpdate = true;
    }

    dais.visible = welcome;
    dais.position.set(gift.position.x, portrait ? -1.32 : -1.33, gift.position.z);
    dais.scale.setScalar(portrait ? 0.78 : 1);
    constellation.visible = mode === "universe" || mode === "finale";
    constellation.position.set(0, mode === "finale" ? 1.55 : 0.35, -4.5);
    constellation.rotation.set(0.08, Math.sin(time * 0.22) * 0.22, -0.16);
    for (const [i, charm] of charms.entries()) charm.rotation.y = time * 0.56 + i * 0.8;
    if (mode === "universe" && !orrery) {
      orrery = createOrrery();
      root.add(orrery.root);
    }
    if (orrery) {
      orrery.root.visible = mode === "universe";
      if (orrery.root.visible) orrery.update(time, portrait);
    }
  }

  return { root, update, bloom };
}
