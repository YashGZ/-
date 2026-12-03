import * as THREE from "three";

/**
 * Builds Gurman's 16th Birthday Cake in Blue & White with:
 * - 3 pastel blue & pearl-white frosted tiers
 * - Hyacinth-inspired blue & white blossom clusters
 * - 16 elegant candles with flickering flames
 * - 16 little glowing stars orbiting the cake
 * - Floating blue, white & silver balloons
 */
export function createBirthdayCake() {
  const root = new THREE.Group();
  root.name = "BirthdayCakeRoot";

  const standMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#eef6ff"),
    roughness: 0.22,
    metalness: 0.72,
  });

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.05, 0.14, 48),
    standMat
  );
  plate.position.y = -1.15;
  root.add(plate);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.52, 0.55, 28),
    standMat
  );
  stem.position.y = -1.48;
  root.add(stem);

  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.08, 0.12, 36),
    standMat
  );
  foot.position.y = -1.78;
  root.add(foot);

  const tiers = [
    {
      radius: 1.72,
      height: 0.78,
      y: -0.69,
      cakeColor: "#9fd0fa",
      icingColor: "#ffffff",
      pearlCount: 30,
    },
    {
      radius: 1.28,
      height: 0.68,
      y: 0.04,
      cakeColor: "#eaf4ff",
      icingColor: "#ffffff",
      pearlCount: 24,
    },
    {
      radius: 0.88,
      height: 0.58,
      y: 0.67,
      cakeColor: "#bae6fd",
      icingColor: "#ffffff",
      pearlCount: 18,
    },
  ];

  const pearlGeom = new THREE.SphereGeometry(0.066, 12, 12);
  const floretGeom = new THREE.SphereGeometry(0.044, 10, 10);
  const hyacinthShades = ["#7cc2fb", "#ffffff", "#a8d8ff", "#ddd6fe"];

  tiers.forEach((tier, tIdx) => {
    const cakeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(tier.cakeColor),
      roughness: 0.5,
      metalness: 0.06,
    });
    const icingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(tier.icingColor),
      roughness: 0.3,
      metalness: 0.08,
    });

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.radius, tier.radius * 1.02, tier.height, 44),
      cakeMat
    );
    body.position.y = tier.y;
    root.add(body);

    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(
        tier.radius * 1.015,
        tier.radius * 1.015,
        0.1,
        44
      ),
      icingMat
    );
    topCap.position.y = tier.y + tier.height / 2 - 0.02;
    root.add(topCap);

    const baseY = tier.y - tier.height / 2 + 0.04;
    for (let i = 0; i < tier.pearlCount; i++) {
      const angle = (i / tier.pearlCount) * Math.PI * 2;
      const pearl = new THREE.Mesh(pearlGeom, icingMat);
      pearl.position.set(
        Math.cos(angle) * (tier.radius + 0.03),
        baseY,
        Math.sin(angle) * (tier.radius + 0.03)
      );
      root.add(pearl);
    }

    // Hyacinth-inspired mini blossom clusters on tiers
    const clusterCount = 6 - tIdx;
    for (let f = 0; f < clusterCount; f++) {
      const angle = (f / clusterCount) * Math.PI * 2 + tIdx * 0.45;
      const cluster = new THREE.Group();
      const color = hyacinthShades[(f + tIdx) % hyacinthShades.length];
      const fMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.38,
      });

      for (let b = 0; b < 5; b++) {
        const dot = new THREE.Mesh(floretGeom, fMat);
        dot.position.set(
          Math.cos(b * 1.3) * 0.045,
          (b - 2) * 0.032,
          Math.sin(b * 1.3) * 0.045
        );
        cluster.add(dot);
      }

      cluster.position.set(
        Math.cos(angle) * (tier.radius + 0.02),
        tier.y + 0.04,
        Math.sin(angle) * (tier.radius + 0.02)
      );
      root.add(cluster);
    }
  });

  // 16 Elegant Candles (10 outer ring + 6 inner ring = 16!)
  const topSurfaceY = 0.67 + 0.58 / 2 + 0.02;
  const candlePositions = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    candlePositions.push([Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0.44]);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    candlePositions.push([Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.52]);
  }

  const candleColors = ["#bae6fd", "#ffffff", "#93c5fd", "#e0f2fe"];
  const flames = [];
  const candleGroup = new THREE.Group();

  candlePositions.forEach(([cx, cz, height], idx) => {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, height, 14),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(candleColors[idx % candleColors.length]),
        roughness: 0.32,
      })
    );
    stick.position.set(cx, topSurfaceY + height / 2, cz);
    candleGroup.add(stick);

    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.06, 8),
      new THREE.MeshBasicMaterial({ color: "#1e293b" })
    );
    wick.position.set(cx, topSurfaceY + height + 0.025, cz);
    candleGroup.add(wick);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(cx, topSurfaceY + height + 0.1, cz);

    const outerFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 10),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#ffd166"),
        transparent: true,
        opacity: 0.92,
      })
    );
    outerFlame.scale.set(0.74, 1.55, 0.74);
    flameGroup.add(outerFlame);

    const innerFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff") })
    );
    innerFlame.scale.set(0.7, 1.35, 0.7);
    innerFlame.position.y = -0.012;
    flameGroup.add(innerFlame);

    candleGroup.add(flameGroup);
    flames.push({
      group: flameGroup,
      phase: idx * 0.95,
    });
  });

  const candleLight = new THREE.PointLight("#ffe3a8", 2.4, 7.5, 1.5);
  candleLight.position.set(0, topSurfaceY + 0.95, 0.25);
  candleGroup.add(candleLight);
  root.add(candleGroup);

  // 16 Little Glowing Stars orbiting gently around the cake
  const orbitStars = [];
  const starRing = new THREE.Group();
  const starGeom = new THREE.OctahedronGeometry(0.075, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: "#f4d58d" });
  const starMatBlue = new THREE.MeshBasicMaterial({ color: "#bae6fd" });

  for (let s = 0; s < 16; s++) {
    const a = (s / 16) * Math.PI * 2;
    const star = new THREE.Mesh(starGeom, s % 2 === 0 ? starMat : starMatBlue);
    const radius = 2.25;
    star.position.set(
      Math.cos(a) * radius,
      0.35 + Math.sin(s * 1.4) * 0.45,
      Math.sin(a) * radius
    );
    starRing.add(star);
    orbitStars.push({ mesh: star, baseY: star.position.y, phase: s * 0.6 });
  }
  root.add(starRing);

  // Floating Blue & White Balloons
  const balloons = [];
  const balloonConfigs = [
    { pos: [-2.5, 1.45, -1.2], color: "#93c5fd", scale: 0.42 },
    { pos: [2.5, 1.55, -1.1], color: "#ffffff", scale: 0.44 },
    { pos: [-1.9, 2.2, -1.9], color: "#bae6fd", scale: 0.36 },
    { pos: [1.95, 2.3, -1.85], color: "#ddd6fe", scale: 0.38 },
    { pos: [0.05, 2.55, -2.35], color: "#e0f2fe", scale: 0.4 },
  ];

  const stringMat = new THREE.LineBasicMaterial({
    color: new THREE.Color("#e0f2fe"),
    transparent: true,
    opacity: 0.45,
  });

  balloonConfigs.forEach((cfg, idx) => {
    const bGroup = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.color),
      roughness: 0.2,
      metalness: 0.14,
    });

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 20), bMat);
    sphere.scale.set(cfg.scale, cfg.scale * 1.18, cfg.scale);
    bGroup.add(sphere);

    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 10), bMat);
    knot.position.y = -cfg.scale * 1.2;
    bGroup.add(knot);

    const linePts = [
      new THREE.Vector3(0, -cfg.scale * 1.22, 0),
      new THREE.Vector3(0.04, -cfg.scale * 2.1, 0.02),
      new THREE.Vector3(-0.02, -cfg.scale * 3.1, -0.02),
    ];
    const stringLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(linePts),
      stringMat
    );
    bGroup.add(stringLine);

    bGroup.position.set(...cfg.pos);
    root.add(bGroup);
    balloons.push({
      group: bGroup,
      baseY: cfg.pos[1],
      baseX: cfg.pos[0],
      phase: idx * 1.1,
    });
  });

  let candlesLit = true;

  function update(elapsed) {
    flames.forEach((f) => {
      if (!candlesLit) {
        f.group.visible = false;
        return;
      }
      f.group.visible = true;
      const flicker =
        1 +
        Math.sin(elapsed * 11 + f.phase) * 0.08 +
        Math.cos(elapsed * 17 + f.phase) * 0.05;
      f.group.scale.set(flicker, flicker * 1.06, flicker);
      f.group.rotation.z = Math.sin(elapsed * 6.5 + f.phase) * 0.08;
    });

    if (candlesLit) {
      candleLight.intensity = 2.2 + Math.sin(elapsed * 9) * 0.28;
    }

    starRing.rotation.y = elapsed * 0.28;
    orbitStars.forEach((s) => {
      s.mesh.position.y = s.baseY + Math.sin(elapsed * 2 + s.phase) * 0.1;
      s.mesh.rotation.y = elapsed * 1.8;
    });

    balloons.forEach((b) => {
      b.group.position.y = b.baseY + Math.sin(elapsed * 1.15 + b.phase) * 0.14;
      b.group.position.x = b.baseX + Math.cos(elapsed * 0.75 + b.phase) * 0.06;
      b.group.rotation.z = Math.sin(elapsed * 0.9 + b.phase) * 0.06;
    });
  }

  function extinguish() {
    candlesLit = false;
    candleLight.intensity = 0.25;
  }

  function relight() {
    candlesLit = true;
    candleLight.intensity = 2.4;
  }

  return {
    root,
    candleLight,
    flames,
    update,
    extinguish,
    relight,
    getCandleTopWorldPos: () => {
      const v = new THREE.Vector3(0, topSurfaceY + 0.65, 0);
      root.localToWorld(v);
      return v;
    },
  };
}
