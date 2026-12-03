import * as THREE from "three";
import { createGlowTexture } from "./createMaterialsAndGeometries";
import { canvasMap, facetedStar, sculptSurface, seededRandom } from "./scenicMaterials";

const tau = Math.PI * 2;

function lathe(profile, segments = 72) {
  return new THREE.LatheGeometry(profile.map(([radius, y]) => new THREE.Vector2(radius, y)), segments);
}

function makeIcingRim(radius, tier, top) {
  return sculptSurface(112, 12, (u, v) => {
    const angle = u * tau;
    const drop = 0.050 + Math.sin(angle * (8 + tier) + 2) ** 6 * 0.126;
    const lip = Math.sin(v * Math.PI * 0.92);
    const r = radius + 0.014 + 0.027 * lip - 0.054 * (1 - v) ** 4;
    return [Math.cos(angle) * r, top + 0.039 - v * drop, Math.sin(angle) * r];
  });
}

function waxTexture() {
  return canvasMap(128, (ctx, size) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    for (let i = -2; i < 8; i++) {
      ctx.strokeStyle = i % 2 ? "#839ac8" : "#d6bd98";
      ctx.globalAlpha = i % 2 ? 0.40 : 0.48;
      ctx.lineWidth = i % 2 ? 3.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(0, i * 22);
      ctx.lineTo(size, i * 22 + 44);
      ctx.stroke();
    }
  });
}

function curvedPetal() {
  return sculptSurface(11, 8, (u, v) => {
    const side = (v - 0.5) * 2;
    const width = Math.sin(Math.PI * u) ** 0.7;
    return [
      side * width * 0.032,
      u * 0.104,
      Math.sin(Math.PI * u) * 0.025 + side * side * width * 0.017 + u ** 4 * 0.016,
    ];
  });
}

export function createBirthdayCake() {
  const root = new THREE.Group();
  root.name = "BirthdayCakeRoot";
  const random = seededRandom(16);
  const standMat = new THREE.MeshPhysicalMaterial({
    color: "#a4bfe0", roughness: 0.33, metalness: 0.52, clearcoat: 0.47,
  });
  const brass = new THREE.MeshStandardMaterial({ color: "#ecd0a2", roughness: 0.31, metalness: 0.66 });
  const cream = new THREE.MeshPhysicalMaterial({ color: "#fcf5f7", roughness: 0.50, clearcoat: 0.13, side: THREE.DoubleSide });
  const plate = new THREE.Mesh(lathe([
    [0, -1.26], [1.87, -1.26], [2.015, -1.245], [2.08, -1.20], [2.095, -1.145],
    [2.08, -1.092], [2.04, -1.076], [1.91, -1.105], [0, -1.106],
  ]), standMat);
  plate.receiveShadow = true;
  const pedestal = new THREE.Mesh(lathe([
    [0, -1.82], [.91, -1.82], [.96, -1.792], [.95, -1.753], [.87, -1.711], [.59, -1.693],
    [.43, -1.65], [.31, -1.55], [.28, -1.41], [.32, -1.33], [.52, -1.24], [0, -1.21],
  ]), standMat);
  root.add(plate, pedestal);
  for (const [r, y] of [[2.084, -1.153], [1.97, -1.085], [0.943, -1.774], [0.44, -1.65]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.013, 8, 72), brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    root.add(ring);
  }

  const tiers = [
    { r: 1.68, low: -1.11, top: -0.33, color: "#759acb", pearls: 48 },
    { r: 1.27, low: -0.33, top: 0.33, color: "#d3dff4", pearls: 40 },
    { r: 0.87, low: 0.33, top: 0.91, color: "#91add6", pearls: 29 },
  ];
  const pearl = new THREE.SphereGeometry(0.046, 10, 8);
  const blossomPetal = curvedPetal();
  const pink = new THREE.MeshPhysicalMaterial({ color: "#ead9ee", side: THREE.DoubleSide, roughness: 0.44, sheen: 0.45 });
  const violet = new THREE.MeshPhysicalMaterial({ color: "#929cdf", side: THREE.DoubleSide, roughness: 0.47, sheen: 0.57 });
  const pose = new THREE.Object3D();
  const pos = new THREE.Vector3();
  const leafGeometry = sculptSurface(11, 6, (u, v) => [
    (v - 0.5) * Math.sin(u * Math.PI) * 0.104,
    u * 0.165,
    Math.sin(u * Math.PI) * 0.041,
  ]);
  const leafMat = new THREE.MeshStandardMaterial({ color: "#83a7a0", side: THREE.DoubleSide, roughness: 0.62 });

  for (const [i, tier] of tiers.entries()) {
    const { r, low, top, color, pearls } = tier;
    const sponge = new THREE.Mesh(lathe([
      [0, low], [r - .036, low], [r - .009, low + .022], [r, low + .052],
      [r - .006, top - .044], [r - .042, top], [0, top],
    ]), new THREE.MeshStandardMaterial({ color, roughness: 0.71 }));
    sponge.castShadow = true;
    sponge.receiveShadow = true;
    root.add(sponge);

    const satinBelt = new THREE.Mesh(lathe([
      [r + .005, low + .073], [r + .010, low + .081], [r + .008, low + .163], [r + .002, low + .171],
    ]), new THREE.MeshPhysicalMaterial({
      color: i % 2 ? "#92adc9" : "#becef0", roughness: 0.36, metalness: 0.12,
      sheen: 0.66, sheenColor: new THREE.Color("#e8d8e9"), side: THREE.DoubleSide,
    }));
    root.add(satinBelt);
    const cap = new THREE.Mesh(lathe([[0, top + .039], [r - .06, top + .04], [r - .035, top + .035]], 88), cream);
    cap.receiveShadow = true;
    root.add(cap, new THREE.Mesh(makeIcingRim(r, i, top), cream));

    const sugar = new THREE.InstancedMesh(pearl, cream, pearls);
    for (let p = 0; p < pearls; p++) {
      const a = p / pearls * tau;
      const radius = r + 0.013;
      pose.position.set(Math.sin(a) * radius, low + 0.045, Math.cos(a) * radius);
      pose.scale.setScalar(0.91 + random() * 0.19);
      pose.updateMatrix();
      sugar.setMatrixAt(p, pose.matrix);
    }
    root.add(sugar);

    const sprays = i === 1 ? [0.39, 2.62] : i === 0 ? [-0.77, 1.39, 3.60] : [-1.07, 1.08];
    for (const arc of sprays) {
      const bunch = new THREE.Group();
      bunch.position.set(Math.sin(arc) * (r + .023), low + 0.30, Math.cos(arc) * (r + .023));
      bunch.rotation.y = arc;
      const count = i === 0 ? 6 : 4;
      const pips = new THREE.InstancedMesh(pearl, brass, count);
      const petals = [cream, pink, violet].map((material) => new THREE.InstancedMesh(blossomPetal, material, count * 6));
      const used = [0, 0, 0];
      for (let j = 0; j < count; j++) {
        pos.set((j - (count - 1) / 2) * 0.075, Math.sin(j * 1.8) * 0.07 + (j % 2) * 0.055, (j % 3) * 0.022);
        pose.position.copy(pos).add(new THREE.Vector3(0, 0, 0.033));
        pose.rotation.set(0, 0, 0);
        pose.scale.setScalar(0.47 + random() * 0.15);
        pose.updateMatrix();
        pips.setMatrixAt(j, pose.matrix);
        const colorSlot = (j + i) % petals.length;
        for (let p = 0; p < 6; p++) {
          pose.position.copy(pos);
          pose.rotation.set(-0.12, 0.09, p / 6 * tau + random() * 0.1);
          pose.scale.setScalar(0.88 + (j % 3) * 0.15);
          pose.updateMatrix();
          petals[colorSlot].setMatrixAt(used[colorSlot]++, pose.matrix);
        }
        if (!(j % 2)) {
          const leaf = new THREE.Mesh(leafGeometry, leafMat);
          leaf.position.copy(pos);
          leaf.position.z -= 0.028;
          leaf.rotation.z = (j % 4 ? -1 : 1) * (0.7 + random());
          bunch.add(leaf);
        }
      }
      petals.forEach((mesh, slot) => { mesh.count = used[slot]; });
      bunch.add(pips, ...petals);
      root.add(bunch);
    }
  }

  const candles = new THREE.Group();
  const candleStick = lathe([[0, 0], [.029, 0], [.034, .025], [.032, .94], [.027, 1], [0, 1]], 18);
  const wax = waxTexture();
  const waxColors = ["#c6d7f6", "#fff6e9", "#a7b8e6", "#d3cade"].map((color) =>
    new THREE.MeshPhysicalMaterial({ color, map: wax, roughness: 0.34, clearcoat: 0.26 })
  );
  const wickMat = new THREE.MeshStandardMaterial({ color: "#383046", roughness: 0.88 });
  const wickGeometry = new THREE.CylinderGeometry(0.006, 0.009, 0.034, 6);
  const outerShape = lathe([[0, 0], [.027, .017], [.046, .049], [.042, .081], [.025, .113], [.009, .155], [0, .189]], 16);
  const innerShape = lathe([[0, 0], [.019, .02], [.022, .047], [.014, .068], [0, .094]], 10);
  const amber = new THREE.MeshBasicMaterial({ color: "#ffc071", transparent: true, opacity: 0.86, toneMapped: false });
  const whiteHot = new THREE.MeshBasicMaterial({ color: "#fff4c8", toneMapped: false });
  const flameHalo = new THREE.SpriteMaterial({
    map: createGlowTexture(64), color: "#ffc78c", transparent: true, opacity: 0.49,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const flames = [];
  const topY = 0.947;
  for (let i = 0; i < 16; i++) {
    const outer = i < 10;
    const angle = i / (outer ? 10 : 6) * tau + (outer ? 0.11 : 0.38);
    const radius = outer ? 0.67 : 0.36;
    const height = outer ? 0.37 + (i % 3) * 0.021 : 0.46 + (i % 3) * 0.023;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const body = new THREE.Mesh(candleStick, waxColors[i % 4]);
    body.position.set(x, topY, z);
    body.scale.y = height;
    candles.add(body);
    const wick = new THREE.Mesh(wickGeometry, wickMat);
    wick.position.set(x, topY + height + 0.012, z);
    candles.add(wick);
    const flame = new THREE.Group();
    flame.position.set(x, topY + height + 0.021, z);
    flame.add(new THREE.Mesh(outerShape, amber), new THREE.Mesh(innerShape, whiteHot));
    const halo = new THREE.Sprite(flameHalo);
    halo.position.y = 0.062;
    halo.scale.set(0.48, 0.48, 1);
    flame.add(halo);
    candles.add(flame);
    flames.push(flame);
  }
  const candleLight = new THREE.PointLight("#ffc787", 3.15, 5, 1.8);
  candleLight.position.set(0, topY + 0.63, 0.26);
  candles.add(candleLight);
  root.add(candles);

  const starRing = new THREE.Group();
  const star = facetedStar(0.094, 4, 0.30);
  const starlight = new THREE.MeshStandardMaterial({
    color: "#cedfff", metalness: 0.50, roughness: 0.30, emissive: "#7c9bd7", emissiveIntensity: 0.38,
  });
  const orbitStars = Array.from({ length: 16 }, (_, i) => {
    const mesh = new THREE.Mesh(star, i % 2 ? starlight : brass);
    const angle = i / 16 * tau;
    const y = Math.sin(i * 1.36) * 0.73 + 0.48;
    mesh.position.set(Math.cos(angle) * 2.27, y, Math.sin(angle) * 2.27);
    starRing.add(mesh);
    return { mesh, y, phase: i * 0.65 };
  });
  root.add(starRing);

  const balloon = lathe([[0, -0.91], [.12, -.84], [.33, -.65], [.58, -.35], [.66, -.05], [.62, .25], [.51, .49], [.31, .64], [.12, .705], [0, .72]], 40);
  const stringMaterial = new THREE.LineBasicMaterial({ color: "#d0c7ec", transparent: true, opacity: 0.66 });
  const balloonSettings = [
    [-2.48, 1.08, -0.95, "#8aabdb", 0.60],
    [2.57, 1.30, -1.22, "#fff6ed", 0.64],
    [-1.93, 1.96, -1.91, "#c1d8f6", 0.56],
    [1.97, 2.09, -1.76, "#c7b8dd", 0.58],
    [0.08, 2.31, -2.68, "#a8bedf", 0.64],
  ];
  const balloons = balloonSettings.map(([x, y, z, color, scale], i) => {
    const group = new THREE.Group();
    const material = new THREE.MeshPhysicalMaterial({
      color, metalness: 0.17, roughness: 0.31, clearcoat: 0.78, clearcoatRoughness: 0.29,
    });
    group.add(new THREE.Mesh(balloon, material));
    const knot = new THREE.Mesh(new THREE.ConeGeometry(.073, .10, 8), material);
    knot.position.y = -.94;
    group.add(knot);
    const stringCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -.95, 0), new THREE.Vector3(-.06, -1.20, .024),
      new THREE.Vector3(.16, -1.63, -.06), new THREE.Vector3(-.10, -2.32, .044),
    ]);
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(stringCurve.getPoints(24)), stringMaterial));
    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    root.add(group);
    return { group, y, x, phase: i * 1.20 };
  });

  let candlesLit = true;

  function update(elapsed) {
    for (const [i, flame] of flames.entries()) {
      if (!candlesLit) break;
      const flicker = Math.sin(elapsed * 12.8 + i * 1.13) * .095 + Math.cos(elapsed * 20.4 + i * 0.67) * .074;
      flame.rotation.z = flicker * 0.9;
      flame.scale.set(1 - flicker * 0.5, 1 + flicker, 1 - flicker * 0.4);
    }
    if (candlesLit) candleLight.intensity = 3.15 + Math.sin(elapsed * 8.1) * 0.24;
    starRing.rotation.y = elapsed * 0.23;
    for (const { mesh, y, phase } of orbitStars) {
      mesh.position.y = y + Math.sin(elapsed * 1.8 + phase) * .12;
      mesh.rotation.set(0.22, elapsed * .77 + phase, 0.1);
    }
    for (const { group, x, y, phase } of balloons) {
      group.position.setX(x + Math.cos(elapsed * .67 + phase) * .09);
      group.position.setY(y + Math.sin(elapsed * .88 + phase) * .13);
      group.rotation.z = Math.sin(elapsed * .91 + phase) * .10;
    }
  }

  function setCandles(lit) {
    candlesLit = lit;
    for (const flame of flames) flame.visible = lit;
    candleLight.intensity = lit ? 3.15 : 0;
  }

  return {
    root,
    update,
    extinguish: () => setCandles(false),
    relight: () => setCandles(true),
    getCandleTopWorldPos: () => root.localToWorld(new THREE.Vector3(0, topY + 0.54, 0)),
  };
}
