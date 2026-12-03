import * as THREE from "three";
import {
  createButterflyWingGeometry,
  createGlowTexture,
  createHeartGeometry,
  createPetalGeometry,
} from "./createMaterialsAndGeometries";

/**
 * Blue & White Dreamy Atmosphere:
 * - Multi-toned twinkling starfield + occasional shooting stars
 * - Anime-inspired glowing moon & soft white clouds
 * - Blue, white, lavender & silver animated butterflies (clickable!)
 * - Floating white petals & blue-white hearts
 * - Particle burst & firework pool
 */
export function createAtmosphere(quality = "high") {
  const root = new THREE.Group();
  root.name = "AtmosphereRoot";

  const counts = {
    high: { stars: 1500, hearts: 22, petals: 36, butterflies: 11, maxBurst: 420 },
    medium: { stars: 850, hearts: 14, petals: 22, butterflies: 8, maxBurst: 260 },
    low: { stars: 420, hearts: 9, petals: 12, butterflies: 5, maxBurst: 160 },
  }[quality] || { stars: 850, hearts: 14, petals: 22, butterflies: 8, maxBurst: 260 };

  const glowTexture = createGlowTexture(64);

  // 1. Twinkling Starfield
  const starGeom = new THREE.BufferGeometry();
  const starPositions = new Float32Array(counts.stars * 3);
  const starColors = new Float32Array(counts.stars * 3);
  const starPalette = [
    new THREE.Color("#ffffff"),
    new THREE.Color("#bae6fd"),
    new THREE.Color("#e0f2fe"),
    new THREE.Color("#ddd6fe"),
    new THREE.Color("#f4d58d"),
  ];

  for (let i = 0; i < counts.stars; i++) {
    const r = 14 + Math.random() * 44;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72 + 1;
    starPositions[i * 3 + 2] = r * Math.cos(phi) - 8;

    const c = starPalette[i % starPalette.length];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }

  starGeom.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  starGeom.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

  const starMat = new THREE.PointsMaterial({
    size: 0.34,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stars = new THREE.Points(starGeom, starMat);
  root.add(stars);

  // 2. Anime-Inspired Luminous Moon & Soft Clouds
  const skyGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 28, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#f8fcff") })
  );
  moonMesh.position.set(3.4, 3.2, -13);
  skyGroup.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: new THREE.Color("#bae6fd"),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(5.8, 5.8, 1);
  moonHalo.position.copy(moonMesh.position);
  skyGroup.add(moonHalo);

  const clouds = [];
  const cloudMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#e0f2fe"),
    transparent: true,
    opacity: 0.16,
  });
  const puffGeom = new THREE.SphereGeometry(0.85, 14, 14);
  const cloudSpots = [
    [-4.8, 2.8, -11.5],
    [0.6, 3.6, -14],
    [4.4, 1.5, -12],
  ];
  cloudSpots.forEach(([cx, cy, cz], idx) => {
    const cg = new THREE.Group();
    [
      [0, 0, 0, 1.2, 0.55],
      [-0.75, -0.1, 0.1, 0.9, 0.45],
      [0.78, -0.08, -0.1, 0.95, 0.48],
    ].forEach(([px, py, pz, sx, sy]) => {
      const puff = new THREE.Mesh(puffGeom, cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(sx, sy, 0.55);
      cg.add(puff);
    });
    cg.position.set(cx, cy, cz);
    skyGroup.add(cg);
    clouds.push({ group: cg, baseX: cx, phase: idx * 2.1 });
  });
  root.add(skyGroup);

  // Shooting Star Streak
  const shootGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1.5, 0.65, 0),
  ]);
  const shootMat = new THREE.LineBasicMaterial({
    color: new THREE.Color("#ffffff"),
    transparent: true,
    opacity: 0,
  });
  const shootingStar = new THREE.Line(shootGeom, shootMat);
  root.add(shootingStar);
  let shootTimer = 3.2;
  let shootActive = 0;

  // 3. Floating Blue & White Hearts
  const heartGeom = createHeartGeometry(0.18);
  const heartColors = ["#93c5fd", "#ffffff", "#bae6fd", "#ddd6fe"];
  const heartMats = heartColors.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        emissive: new THREE.Color(hex),
        emissiveIntensity: 0.18,
        roughness: 0.3,
        metalness: 0.18,
        transparent: true,
        opacity: 0.74,
      })
  );

  const hearts = [];
  for (let i = 0; i < counts.hearts; i++) {
    const mesh = new THREE.Mesh(heartGeom, heartMats[i % heartMats.length]);
    const x = (Math.random() - 0.5) * 18;
    const y = (Math.random() - 0.5) * 11;
    const z = -2 - Math.random() * 11;
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(0.55 + Math.random() * 0.8);
    root.add(mesh);
    hearts.push({
      mesh,
      baseX: x,
      speed: 0.26 + Math.random() * 0.4,
      swayFreq: 0.6 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.75,
    });
  }

  // 4. Floating White & Sky-Blue Petals
  const petalGeom = createPetalGeometry();
  const petalColors = ["#ffffff", "#e0f2fe", "#bae6fd", "#ede9fe"];
  const petalMats = petalColors.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        side: THREE.DoubleSide,
        roughness: 0.5,
        transparent: true,
        opacity: 0.78,
      })
  );

  const petals = [];
  for (let i = 0; i < counts.petals; i++) {
    const mesh = new THREE.Mesh(petalGeom, petalMats[i % petalMats.length]);
    const x = (Math.random() - 0.5) * 16;
    const y = (Math.random() - 0.5) * 10;
    const z = -1.5 - Math.random() * 9;
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(0.28 + Math.random() * 0.24);
    root.add(mesh);
    petals.push({
      mesh,
      fallSpeed: 0.2 + Math.random() * 0.28,
      driftX: (Math.random() - 0.5) * 0.18,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // 5. Pastel Blue, Sky Blue, White, Lavender & Silver Butterflies (Interactive!)
  const wingGeom = createButterflyWingGeometry();
  const butterflyColors = ["#7dd3fc", "#bae6fd", "#ffffff", "#ddd6fe", "#e2e8f0"];
  const butterflies = [];
  const butterflyHitMeshes = [];

  for (let i = 0; i < counts.butterflies; i++) {
    const bGroup = new THREE.Group();
    const color = butterflyColors[i % butterflyColors.length];
    const wingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      emissive: new THREE.Color(color),
      emissiveIntensity: 0.28,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      roughness: 0.3,
    });

    const rightWing = new THREE.Mesh(wingGeom, wingMat);
    const leftWing = new THREE.Mesh(wingGeom, wingMat);
    leftWing.scale.x = -1;

    bGroup.add(rightWing);
    bGroup.add(leftWing);
    bGroup.scale.setScalar(0.38 + Math.random() * 0.18);

    rightWing.userData.butterflyIndex = i;
    leftWing.userData.butterflyIndex = i;
    butterflyHitMeshes.push(rightWing, leftWing);

    root.add(bGroup);
    butterflies.push({
      group: bGroup,
      rightWing,
      leftWing,
      radiusX: 3.0 + Math.random() * 3.8,
      radiusY: 1.3 + Math.random() * 1.6,
      centerZ: -1.6 - Math.random() * 4.8,
      speed: 0.3 + Math.random() * 0.28,
      flapSpeed: 8.5 + Math.random() * 4.0,
      phase: (i / counts.butterflies) * Math.PI * 2,
      boost: 0,
    });
  }

  function flutterButterfly(index) {
    const b = butterflies[index];
    if (!b) return null;
    b.boost = 1.6;
    return b.group.position.clone();
  }

  // 6. Particle Burst / Firework Pool
  const maxParticles = counts.maxBurst;
  const burstGeom = new THREE.BufferGeometry();
  const burstPos = new Float32Array(maxParticles * 3);
  const burstCol = new Float32Array(maxParticles * 3);
  const burstVel = new Float32Array(maxParticles * 3);
  const burstLife = new Float32Array(maxParticles);
  const burstDecay = new Float32Array(maxParticles);

  for (let i = 0; i < maxParticles; i++) {
    burstPos[i * 3 + 1] = -9999;
    burstLife[i] = 0;
  }

  burstGeom.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
  burstGeom.setAttribute("color", new THREE.BufferAttribute(burstCol, 3));

  const burstMat = new THREE.PointsMaterial({
    size: 0.28,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const burstPoints = new THREE.Points(burstGeom, burstMat);
  burstPoints.frustumCulled = false;
  root.add(burstPoints);

  let poolCursor = 0;

  function spawnBurst(
    origin = new THREE.Vector3(0, 0, 0),
    count = 85,
    speedRange = [2.2, 5.2],
    paletteHex = ["#bae6fd", "#ffffff", "#93c5fd", "#f4d58d"]
  ) {
    const colors = paletteHex.map((h) => new THREE.Color(h));
    for (let i = 0; i < count; i++) {
      const idx = poolCursor;
      poolCursor = (poolCursor + 1) % maxParticles;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed =
        speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);

      burstPos[idx * 3] = origin.x;
      burstPos[idx * 3 + 1] = origin.y;
      burstPos[idx * 3 + 2] = origin.z;

      burstVel[idx * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      burstVel[idx * 3 + 1] = Math.abs(Math.cos(phi)) * speed * 0.95 + 1.0;
      burstVel[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      const c = colors[i % colors.length];
      burstCol[idx * 3] = c.r;
      burstCol[idx * 3 + 1] = c.g;
      burstCol[idx * 3 + 2] = c.b;

      burstLife[idx] = 1.0;
      burstDecay[idx] = 0.44 + Math.random() * 0.35;
    }

    burstGeom.attributes.position.needsUpdate = true;
    burstGeom.attributes.color.needsUpdate = true;
  }

  function spawnFirework(origin) {
    const palettes = [
      ["#bae6fd", "#ffffff", "#f4d58d"],
      ["#93c5fd", "#ddd6fe", "#ffffff"],
      ["#f4d58d", "#e0f2fe", "#f7c5d8"],
    ];
    const chosen = palettes[Math.floor(Math.random() * palettes.length)];
    spawnBurst(
      origin,
      Math.min(75, Math.floor(maxParticles / 3)),
      [2.4, 5.4],
      chosen
    );
  }

  function update(dt, elapsed, sceneMode) {
    stars.rotation.y = elapsed * (sceneMode === "finale" ? 0.025 : 0.012);
    starMat.opacity = sceneMode === "finale" || sceneMode === "dreamworld" ? 0.92 : 0.72;

    const showSky =
      sceneMode === "dreamworld" ||
      sceneMode === "garden" ||
      sceneMode === "finale" ||
      sceneMode === "story" ||
      sceneMode === "reveal";
    skyGroup.visible = showSky;

    if (showSky) {
      clouds.forEach((c) => {
        c.group.position.x = c.baseX + Math.sin(elapsed * 0.14 + c.phase) * 1.1;
      });
    }

    // Occasional Shooting Star
    shootTimer -= dt;
    if (shootTimer <= 0 && shootActive <= 0) {
      shootActive = 1;
      shootTimer = 4.5 + Math.random() * 5.0;
      shootingStar.position.set(
        (Math.random() - 0.2) * 8,
        3.5 + Math.random() * 2,
        -10
      );
    }
    if (shootActive > 0) {
      shootActive -= dt * 1.5;
      shootingStar.position.x -= dt * 8.5;
      shootingStar.position.y -= dt * 3.6;
      shootMat.opacity = Math.max(0, Math.sin(shootActive * Math.PI) * 0.85);
    } else {
      shootMat.opacity = 0;
    }

    const heartSpeedMult = sceneMode === "opening" ? 2.5 : 1.0;
    hearts.forEach((h) => {
      h.mesh.position.y += h.speed * heartSpeedMult * dt;
      h.mesh.position.x =
        h.baseX + Math.sin(elapsed * h.swayFreq + h.phase) * 0.45;
      h.mesh.rotation.y += h.spin * dt;
      if (h.mesh.position.y > 6.5) h.mesh.position.y = -6.5;
    });

    petals.forEach((p) => {
      p.mesh.position.y -= p.fallSpeed * dt;
      p.mesh.position.x +=
        (Math.sin(elapsed * 0.9 + p.phase) * 0.35 + p.driftX) * dt;
      p.mesh.rotation.x += 0.6 * dt;
      p.mesh.rotation.z += 0.4 * dt;
      if (p.mesh.position.y < -5.8) {
        p.mesh.position.y = 5.8;
        p.mesh.position.x = (Math.random() - 0.5) * 16;
      }
    });

    butterflies.forEach((b) => {
      if (b.boost > 0) b.boost = Math.max(0, b.boost - dt * 1.2);
      const t = elapsed * b.speed + b.phase;
      const nextX = Math.sin(t) * b.radiusX;
      const nextY = Math.sin(t * 1.6) * b.radiusY + 0.6 + b.boost * 0.6;
      const nextZ = b.centerZ + Math.cos(t * 0.8) * 1.5;

      const dx = nextX - b.group.position.x;
      const dz = nextZ - b.group.position.z;
      b.group.position.set(nextX, nextY, nextZ);
      b.group.rotation.y = Math.atan2(dx, dz);
      b.group.rotation.x = 0.28;

      const flap =
        Math.sin(elapsed * (b.flapSpeed + b.boost * 9) + b.phase) * 0.88;
      b.rightWing.rotation.y = flap;
      b.leftWing.rotation.y = -flap;
    });

    let anyActive = false;
    for (let i = 0; i < maxParticles; i++) {
      if (burstLife[i] <= 0) continue;
      anyActive = true;

      burstLife[i] -= burstDecay[i] * dt;
      if (burstLife[i] <= 0) {
        burstLife[i] = 0;
        burstPos[i * 3 + 1] = -9999;
        continue;
      }

      burstVel[i * 3] *= 0.985;
      burstVel[i * 3 + 1] = burstVel[i * 3 + 1] * 0.985 - 2.4 * dt;
      burstVel[i * 3 + 2] *= 0.985;

      burstPos[i * 3] += burstVel[i * 3] * dt;
      burstPos[i * 3 + 1] += burstVel[i * 3 + 1] * dt;
      burstPos[i * 3 + 2] += burstVel[i * 3 + 2] * dt;

      const fade = Math.max(0, burstLife[i]);
      burstCol[i * 3] *= 0.992 + fade * 0.008;
    }

    if (anyActive) {
      burstGeom.attributes.position.needsUpdate = true;
      burstGeom.attributes.color.needsUpdate = true;
    }
  }

  function dispose() {
    glowTexture.dispose();
    starGeom.dispose();
    starMat.dispose();
    shootGeom.dispose();
    shootMat.dispose();
    puffGeom.dispose();
    cloudMat.dispose();
    heartGeom.dispose();
    heartMats.forEach((m) => m.dispose());
    petalGeom.dispose();
    petalMats.forEach((m) => m.dispose());
    wingGeom.dispose();
    burstGeom.dispose();
    burstMat.dispose();
  }

  return {
    root,
    butterflyHitMeshes,
    flutterButterfly,
    spawnBurst,
    spawnFirework,
    update,
    dispose,
  };
}
