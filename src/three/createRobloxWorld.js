import * as THREE from "three";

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

  const grassMat = new THREE.MeshStandardMaterial({ color: "#7cc2fb", roughness: 0.55 });
  const earthMat = new THREE.MeshStandardMaterial({ color: "#dbeafe", roughness: 0.7 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 });
  const blueWallMat = new THREE.MeshStandardMaterial({ color: "#93c5fd", roughness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#5086c4", roughness: 0.4 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#a47e5c", roughness: 0.75 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#bae6fd", roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#f4d58d",
    emissive: "#b8861e",
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.6,
  });

  // Main floating island
  const mainIsland = new THREE.Group();
  const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 3.6), earthMat);
  baseBlock.position.y = -0.75;
  mainIsland.add(baseBlock);

  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.22, 3.75), grassMat);
  topSlab.position.y = -0.32;
  mainIsland.add(topSlab);

  // Cute Block Cottage
  const house = new THREE.Group();
  house.position.set(-1.1, 0.35, -0.55);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 1.25), whiteMat);
  house.add(walls);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.08), blueWallMat);
  door.position.set(0, -0.25, 0.62);
  house.add(door);

  const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.06), goldMat);
  win1.position.set(-0.4, 0.14, 0.62);
  house.add(win1);

  const win2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.06), goldMat);
  win2.position.set(0.4, 0.14, 0.62);
  house.add(win2);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.72, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.9;
  house.add(roof);

  mainIsland.add(house);

  // Blocky Trees
  const makeTree = (x, z, scale = 1) => {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.24), woodMat);
    trunk.position.y = 0.36;
    t.add(trunk);
    const crown1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.52, 0.86), leafMat);
    crown1.position.y = 0.88;
    t.add(crown1);
    const crown2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.56), whiteMat);
    crown2.position.y = 1.26;
    t.add(crown2);
    t.position.set(x, -0.2, z);
    t.scale.setScalar(scale);
    return t;
  };

  mainIsland.add(makeTree(1.45, -0.95, 1.0));
  mainIsland.add(makeTree(-1.75, 1.05, 0.8));

  // Stepping Pathway Blocks
  for (let p = 0; p < 4; p++) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.38), whiteMat);
    pad.position.set(-0.3 + p * 0.52, -0.18, 0.75 + (p % 2) * 0.12);
    mainIsland.add(pad);
  }

  // Avatar Pedestal & Character Placeholder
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
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.95),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    card.position.y = 0.52;
    avatarGroup.add(card);
  } else {
    // Minimal cute block figure silhouette placeholder (not inventing a specific avatar)
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.2), blueWallMat);
    legs.position.y = 0.17;
    avatarGroup.add(legs);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.22), whiteMat);
    torso.position.y = 0.54;
    avatarGroup.add(torso);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), leafMat);
    head.position.y = 0.9;
    avatarGroup.add(head);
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
    const body = new THREE.Mesh(new THREE.BoxGeometry(...cfg.size), earthMat);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.size[0] + 0.12, 0.14, cfg.size[2] + 0.12),
      grassMat
    );
    cap.position.y = cfg.size[1] / 2 + 0.05;
    isl.add(body, cap);
    isl.position.set(...cfg.pos);
    root.add(isl);
    sideIslands.push({ group: isl, baseY: cfg.pos[1], phase: idx * 1.8 });
  });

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

  starPositions.forEach(([sx, sy, sz], idx) => {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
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
    const worldPos = item.mesh.position.clone();
    root.localToWorld(worldPos);
    return worldPos;
  }

  function resetStars() {
    collectibleStars.forEach((s) => {
      s.collected = false;
      s.mesh.visible = true;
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
    collectStar,
    resetStars,
    update,
  };
}
