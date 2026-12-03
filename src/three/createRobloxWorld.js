import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { facetedStar, seededRandom } from "./scenicMaterials";

function bevel(width, height, depth) {
  return new RoundedBoxGeometry(width, height, depth, 2, Math.min(width, height, depth, 0.14) * 0.3);
}

/**
 * Cute Roblox-inspired 3D Block World:
 * - Pastel blue & white floating islands connected by stepping blocks
 * - Cute block cottage with windows & doorway
 * - Blocky trees & blue/white flowers
 * - 5 clickable glowing collectible stars
 * - Avatar Pedestal (supports custom avatar image URL or cute block placeholder)
 */
export function createRobloxWorld(avatarImageUrl = null) {
  const root = new THREE.Group();
  root.name = "RobloxWorldRoot";

  const grassMat = new THREE.MeshStandardMaterial({ color: "#7eacd1", roughness: 0.75 });
  const earthMat = new THREE.MeshStandardMaterial({ color: "#8e97bc", roughness: 0.83 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 });
  const blueWallMat = new THREE.MeshStandardMaterial({ color: "#93c5fd", roughness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#496aab", roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#a47e5c", roughness: 0.75 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#aecbe5", roughness: 0.59 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#f4d58d",
    emissive: "#b8861e",
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.6,
  });

  const driftstone = new THREE.MeshStandardMaterial({ color: "#677ba6", roughness: 0.82 });
  const windowGlass = new THREE.MeshStandardMaterial({
    color: "#f5dbae", emissive: "#ffd49e", emissiveIntensity: 0.40, roughness: 0.37,
  });
  const random = seededRandom(41);
  const addBlock = (parent, dimensions, position, material) => {
    const piece = new THREE.Mesh(bevel(...dimensions), material);
    piece.position.set(...position);
    parent.add(piece);
    return piece;
  };

  // Main floating island
  const mainIsland = new THREE.Group();
  const baseBlock = new THREE.Mesh(bevel(4.4, 0.7, 3.6), earthMat);
  baseBlock.position.y = -0.75;
  mainIsland.add(baseBlock);

  const topSlab = new THREE.Mesh(bevel(4.55, 0.22, 3.75), grassMat);
  topSlab.position.y = -0.32;
  topSlab.receiveShadow = true;
  mainIsland.add(topSlab);
  const strata = [
    [[4.31, 0.21, 3.50], [0, -0.62, 0.015]],
    [[3.62, 0.46, 2.95], [0.18, -1.14, -0.13]],
    [[2.92, 0.43, 2.39], [-0.18, -1.49, -0.04]],
    [[1.65, 0.34, 1.35], [0.08, -1.81, 0.19]],
    [[0.82, 0.27, 0.75], [0.28, -2.04, 0.16]],
  ];
  strata.forEach(([size, position], i) => addBlock(mainIsland, size, position, i % 2 ? earthMat : driftstone));
  for (let i = 0; i < 13; i++) {
    const x = (random() - 0.5) * 3.8;
    const y = -0.74 - random() * 0.67;
    addBlock(mainIsland, [0.11 + random() * 0.44, 0.10 + random() * 0.2, 0.26], [x, y, y < -1.08 ? 1.40 : 1.78], i % 2 ? driftstone : earthMat);
  }

  // Cute Block Cottage
  const house = new THREE.Group();
  house.position.set(-1.1, 0.35, -0.55);

  const walls = new THREE.Mesh(bevel(1.35, 1.1, 1.25), whiteMat);
  walls.castShadow = true;
  house.add(walls);
  addBlock(house, [1.41, 0.12, 1.32], [0, -0.51, 0], driftstone);
  for (let i = 0; i < 4; i++) {
    addBlock(house, [1.36, 0.014, 1.26], [0, -0.38 + i * 0.22, 0], leafMat);
  }

  const door = new THREE.Mesh(bevel(0.36, 0.58, 0.08), blueWallMat);
  door.position.set(0, -0.25, 0.62);
  house.add(door);

  for (const x of [-0.43, 0.43]) {
    addBlock(house, [0.30, 0.31, 0.08], [x, 0.13, 0.64], roofMat);
    addBlock(house, [0.222, 0.235, 0.025], [x, 0.13, 0.691], windowGlass);
    addBlock(house, [0.225, 0.023, 0.035], [x, 0.13, 0.703], whiteMat);
    addBlock(house, [0.025, 0.235, 0.035], [x, 0.13, 0.703], whiteMat);
    addBlock(house, [0.31, 0.06, 0.11], [x, -0.02, 0.68], whiteMat);
  }
  addBlock(house, [0.48, 0.08, 0.30], [0, -0.525, 0.72], whiteMat);
  addBlock(house, [0.022, 0.06, 0.02], [0.115, -0.23, 0.685], goldMat);
  addBlock(house, [0.17, 0.55, 0.20], [0.43, 1.01, -0.34], driftstone);
  addBlock(house, [0.24, 0.08, 0.24], [0.43, 1.30, -0.34], whiteMat);

  const roofAngle = 0.62;
  for (const side of [-1, 1]) {
    const slope = new THREE.Group();
    slope.position.set(side * 0.37, 0.78, 0);
    slope.rotation.z = -side * roofAngle;
    addBlock(slope, [0.96, 0.12, 1.60], [0, 0, 0], roofMat).castShadow = true;
    for (let row = 0; row < 4; row++) {
      for (let t = 0; t < 6; t++) {
        addBlock(slope, [0.23, 0.035, 0.244], [(row - 1.5) * 0.23, 0.074, (t - 2.5) * 0.247], (t + row) % 5 ? roofMat : blueWallMat);
      }
    }
    addBlock(slope, [0.99, 0.07, 0.047], [0, 0.045, 0.811], leafMat);
    house.add(slope);
  }
  addBlock(house, [0.12, 0.13, 1.67], [0, 1.055, 0], blueWallMat);
  const gable = new THREE.ExtrudeGeometry(new THREE.Shape([
    new THREE.Vector2(-0.66, 0.48), new THREE.Vector2(0.66, 0.48), new THREE.Vector2(0, 0.98),
  ]), { depth: 1.24, bevelEnabled: false });
  gable.translate(0, 0, -0.62);
  house.add(new THREE.Mesh(gable, whiteMat));

  mainIsland.add(house);

  // Blocky Trees
  const makeTree = (x, z, scale = 1) => {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(bevel(0.24, 0.72, 0.24), woodMat);
    trunk.position.y = 0.36;
    t.add(trunk);
    const crown1 = new THREE.Mesh(bevel(0.86, 0.52, 0.86), leafMat);
    crown1.position.y = 0.88;
    t.add(crown1);
    const crown2 = new THREE.Mesh(bevel(0.56, 0.42, 0.56), whiteMat);
    crown2.position.y = 1.26;
    t.add(crown2);
    for (let i = 0; i < 6; i++) {
      const angle = i * 2.4;
      addBlock(t, [0.30, 0.22, 0.31], [Math.cos(angle) * 0.34, 0.79 + i * 0.07, Math.sin(angle) * 0.34], i % 2 ? leafMat : blueWallMat);
    }
    t.position.set(x, -0.2, z);
    t.scale.setScalar(scale);
    return t;
  };

  mainIsland.add(makeTree(1.45, -0.95, 1.0));
  mainIsland.add(makeTree(-1.75, 1.05, 0.8));

  // Stepping Pathway Blocks
  for (let p = 0; p < 4; p++) {
    const pad = new THREE.Mesh(bevel(0.48, 0.08, 0.38), whiteMat);
    pad.position.set(-0.3 + p * 0.52, -0.18, 0.75 + (p % 2) * 0.12);
    mainIsland.add(pad);
  }

  const flowerHead = bevel(0.12, 0.055, 0.12);
  const flowerStem = bevel(0.025, 0.13, 0.025);
  const flowerMaterial = new THREE.MeshStandardMaterial({ color: "#628f92", roughness: 0.74 });
  const balconyFlowers = new THREE.InstancedMesh(flowerHead, whiteMat, 30);
  const stalks = new THREE.InstancedMesh(flowerStem, flowerMaterial, 30);
  const pose = new THREE.Object3D();
  for (let i = 0; i < 30; i++) {
    const side = i % 2 ? 1 : -1;
    pose.position.set(side * (1.26 + random() * 0.74), -0.08, 0.37 + random() * 1.27);
    pose.rotation.y = i * 0.39;
    pose.updateMatrix();
    stalks.setMatrixAt(i, pose.matrix);
    pose.position.y += 0.077;
    pose.updateMatrix();
    balconyFlowers.setMatrixAt(i, pose.matrix);
    if (i % 3 === 0) balconyFlowers.setColorAt(i, new THREE.Color("#adc9ef"));
  }
  mainIsland.add(stalks, balconyFlowers);

  // Avatar Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.52, 0.16, 6),
    whiteMat
  );
  pedestal.position.set(0.75, -0.14, 0.55);
  mainIsland.add(pedestal);

  const avatarGroup = new THREE.Group();
  avatarGroup.position.set(0.75, 0.02, 0.55);

  if (avatarImageUrl) {
    const tex = new THREE.TextureLoader().load(avatarImageUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.95),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    card.position.y = 0.52;
    avatarGroup.add(card);
  } else {
    // Dress the generic display figure while retaining the configurable avatar slot.
    for (const side of [-1, 1]) {
      addBlock(avatarGroup, [0.14, 0.31, 0.18], [side * 0.091, 0.17, 0], blueWallMat);
      addBlock(avatarGroup, [0.16, 0.095, 0.225], [side * 0.091, 0.044, 0.031], driftstone);
      const arm = addBlock(avatarGroup, [0.10, 0.32, 0.17], [side * 0.225, 0.51, 0], leafMat);
      arm.rotation.z = side * 0.14;
    }
    addBlock(avatarGroup, [0.34, 0.34, 0.21], [0, 0.49, 0], whiteMat);
    addBlock(avatarGroup, [0.33, 0.26, 0.28], [0, 0.82, 0], leafMat);
    addBlock(avatarGroup, [0.35, 0.08, 0.30], [0, 0.969, -0.01], roofMat);
    for (const side of [-1, 1]) addBlock(avatarGroup, [0.031, 0.040, 0.01], [side * 0.068, 0.85, 0.145], driftstone);
    const pin = new THREE.Mesh(facetedStar(0.044, 4), goldMat);
    pin.position.set(0.075, 0.56, 0.117);
    avatarGroup.add(pin);
  }
  mainIsland.add(avatarGroup);

  root.add(mainIsland);

  // Two Side Floating Mini-Islands
  const sideIslands = [];
  [
    { pos: [-3.15, 0.85, -1.3], size: [1.45, 0.45, 1.35] },
    { pos: [3.2, 1.05, -1.15], size: [1.55, 0.48, 1.4] },
  ].forEach((cfg, idx) => {
    const isl = new THREE.Group();
    const body = new THREE.Mesh(bevel(...cfg.size), earthMat);
    const cap = new THREE.Mesh(
      bevel(cfg.size[0] + 0.12, 0.14, cfg.size[2] + 0.12),
      grassMat
    );
    cap.position.y = cfg.size[1] / 2 + 0.05;
    isl.add(body, cap);
    addBlock(isl, [cfg.size[0] * 0.72, 0.24, cfg.size[2] * 0.77], [0.08, -0.33, -0.06], driftstone);
    addBlock(isl, [cfg.size[0] * 0.37, 0.20, cfg.size[2] * 0.44], [-0.12, -0.51, 0.06], earthMat);
    const littleTree = makeTree(idx ? 0.29 : -0.33, -0.23, 0.39);
    littleTree.position.y = 0.32;
    isl.add(littleTree);
    isl.position.set(...cfg.pos);
    root.add(isl);
    sideIslands.push({ group: isl, baseY: cfg.pos[1], phase: idx * 1.8 });
  });

  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      addBlock(root, [0.27, 0.10, 0.30], [side * (2.17 + i * 0.195), -0.05 + i * 0.25, 0.19 - i * 0.24], whiteMat);
    }
  }

  // 5 Collectible Golden Stars hidden across the Roblox World
  const starPositions = [
    [-1.1, 1.75, -0.55],
    [1.45, 1.45, -0.95],
    [-3.15, 1.65, -1.3],
    [3.2, 1.85, -1.15],
    [0.05, 0.48, 1.35],
  ];

  const collectibleStars = [];
  const starHitMeshes = [];

  const starShape = facetedStar(0.25, 5, 0.36);
  starPositions.forEach(([sx, sy, sz], idx) => {
    const star = new THREE.Mesh(starShape, goldMat);
    star.position.set(sx, sy, sz);
    star.userData.robloxStarIndex = idx;
    root.add(star);
    collectibleStars.push({
      mesh: star,
      baseY: sy,
      phase: idx * 1.2,
      collected: false,
    });
    starHitMeshes.push(star);
  });

  function collectStar(idx) {
    const item = collectibleStars[idx];
    if (!item || item.collected) return null;
    item.collected = true;
    item.mesh.visible = false;
    const worldPos = item.mesh.getWorldPosition(new THREE.Vector3());
    return worldPos;
  }

  function resetStars() {
    collectibleStars.forEach((s) => {
      s.collected = false;
      s.mesh.visible = true;
    });
  }

  function layout(portrait) {
    sideIslands.forEach(({ group }, index) => {
      const x = portrait ? (index ? 2.66 : -2.66) : (index ? 3.2 : -3.15);
      group.position.x = x;
      collectibleStars[index + 2].mesh.position.x = x;
    });
  }

  function update(elapsed) {
    mainIsland.position.y = Math.sin(elapsed * 0.9) * 0.07;
    avatarGroup.rotation.y = Math.sin(elapsed * 1.3) * 0.25;

    sideIslands.forEach((isl) => {
      isl.group.position.y = isl.baseY + Math.sin(elapsed * 1.15 + isl.phase) * 0.12;
    });

    collectibleStars.forEach((s) => {
      if (s.collected) return;
      s.mesh.rotation.y = elapsed * 1.9;
      s.mesh.position.y = s.baseY + Math.sin(elapsed * 2.2 + s.phase) * 0.1;
    });
  }

  return {
    root,
    starHitMeshes,
    layout,
    collectStar,
    resetStars,
    update,
  };
}
