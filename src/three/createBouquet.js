import * as THREE from "three";
import gsap from "gsap";
import { createHyacinthKit } from "./createHyacinth";
import { disposeObjects, facetedStar, makeRibbonLoop, sculptSurface } from "./scenicMaterials";

function getBouquetSlot(index) {
  if (index === 0) {
    return { x: 0, z: 0, tiltX: 0.04, tiltZ: 0.02, height: 1.62, scale: 1.06 };
  }
  const goldenAngle = 2.39996323;
  const ring = Math.sqrt(index) * 0.24;
  const angle = index * goldenAngle;
  const x = Math.cos(angle) * ring;
  const z = Math.sin(angle) * ring * 0.85;

  return {
    x,
    z,
    tiltX: z * 0.5,
    tiltZ: -x * 0.5,
    height: 1.52 - ring * 0.25 + (index % 2) * 0.08,
    scale: Math.max(0.76, 1.02 - ring * 0.13),
  };
}

function createFlowerMesh(type) {
  if (type === "blueHyacinth" || type === "whiteHyacinth") {
    const { plant, crown } = createHyacinthKit(false)(type === "blueHyacinth");
    plant.scale.setScalar(1.17);
    const flowerRoot = new THREE.Group();
    flowerRoot.add(plant);
    return { flowerRoot, head: crown };
  }

  const flowerRoot = new THREE.Group();

  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#5a916a"),
    roughness: 0.62,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#6fa880"),
    roughness: 0.5,
    side: THREE.DoubleSide,
  });

  const stemHeight = 1.65;
  const stemLine = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.095, 0.66, 0.11),
    new THREE.Vector3(0.09, 1.03, -0.08), new THREE.Vector3(0, stemHeight, 0)
  );
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemLine, 20, 0.019, 7, false), stemMat);
  flowerRoot.add(stem);

  const leafGeom = sculptSurface(15, 9, (u, v) => {
    const across = 2 * v - 1;
    const width = Math.sin(Math.PI * u) ** 0.85 * 0.115;
    return [across * width, u * 0.42, u ** 2 * 0.14 + across ** 2 * width * 0.31];
  });
  const leaf1 = new THREE.Mesh(leafGeom, leafMat);
  leaf1.position.set(0.08, stemHeight * 0.58, 0.02);
  leaf1.rotation.set(0.2, 0.3, -0.72);
  flowerRoot.add(leaf1);

  const leaf2 = new THREE.Mesh(leafGeom, leafMat);
  leaf2.position.set(-0.08, stemHeight * 0.44, -0.02);
  leaf2.rotation.set(-0.2, -0.2, 0.74);
  flowerRoot.add(leaf2);

  const head = new THREE.Group();
  head.position.y = stemHeight;
  flowerRoot.add(head);

  if (type === "rose") {
    const innerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e87a9e"),
      roughness: 0.42,
      side: THREE.DoubleSide,
    });
    const outerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffd2e2"),
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), innerMat);
    bud.scale.set(0.85, 1.15, 0.85);
    head.add(bud);

    const petalGeom = new THREE.SphereGeometry(
      0.12,
      12,
      10,
      0,
      Math.PI * 1.1,
      0,
      Math.PI * 0.75
    );
    for (let i = 0; i < 11; i++) {
      const petal = new THREE.Mesh(petalGeom, i < 5 ? innerMat : outerMat);
      const angle = i * 2.25;
      const radius = 0.06 + (i / 11) * 0.1;
      petal.position.set(
        Math.cos(angle) * radius,
        0.02 + (i / 11) * 0.015,
        Math.sin(angle) * radius
      );
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = 0.25 + (i / 11) * 0.48;
      petal.scale.set(0.95, 1.1, 0.7);
      head.add(petal);
    }
  } else if (type === "tulip") {
    const shades = ["#93c5fd", "#f4a7c4", "#e0f2fe"];
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(shades[Math.floor(Math.random() * shades.length)]),
      roughness: 0.36,
      side: THREE.DoubleSide,
    });
    const petalGeom = new THREE.SphereGeometry(
      0.15,
      12,
      12,
      0,
      Math.PI * 0.9,
      0,
      Math.PI * 0.82
    );
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeom, mat);
      petal.position.set(Math.cos(angle) * 0.055, 0.09, Math.sin(angle) * 0.055);
      petal.rotation.y = -angle;
      petal.rotation.x = 0.22;
      petal.scale.set(0.75, 1.35, 0.58);
      head.add(petal);
    }
  } else if (type === "sunflower") {
    const center = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.12, 0.06, 18),
      new THREE.MeshStandardMaterial({ color: "#4e2d18", roughness: 0.85 })
    );
    center.rotation.x = 0.32;
    head.add(center);

    const petalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f7c948"),
      roughness: 0.4,
      side: THREE.DoubleSide,
    });
    const pGeom = new THREE.SphereGeometry(0.085, 10, 8);
    pGeom.scale(0.55, 0.22, 1.9);

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const p = new THREE.Mesh(pGeom, petalMat);
      p.position.set(Math.cos(angle) * 0.18, 0.01, Math.sin(angle) * 0.18);
      p.rotation.y = -angle + Math.PI / 2;
      p.rotation.x = 0.16;
      head.add(p);
    }
    head.rotation.x = 0.35;
  } else if (type === "lily") {
    const lilyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      emissive: new THREE.Color("#bae6fd"),
      emissiveIntensity: 0.14,
      roughness: 0.32,
      side: THREE.DoubleSide,
    });
    const pGeom = new THREE.SphereGeometry(0.11, 10, 10);
    pGeom.scale(0.55, 0.2, 2.15);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(pGeom, lilyMat);
      p.position.set(Math.cos(angle) * 0.15, 0.06, Math.sin(angle) * 0.15);
      p.rotation.y = -angle + Math.PI / 2;
      p.rotation.x = -0.35;
      head.add(p);
    }

    const stamenMat = new THREE.MeshStandardMaterial({ color: "#f4d58d", roughness: 0.3 });
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), stamenMat);
      st.position.set(Math.cos(a) * 0.045, 0.14, Math.sin(a) * 0.045);
      head.add(st);
    }
  } else if (type === "daisy") {
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 14, 12),
      new THREE.MeshStandardMaterial({ color: "#f7cb4d", roughness: 0.45 })
    );
    center.scale.set(1, 0.55, 1);
    head.add(center);

    const petalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    const pGeom = new THREE.SphereGeometry(0.075, 10, 8);
    pGeom.scale(0.5, 0.18, 1.8);

    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const p = new THREE.Mesh(pGeom, petalMat);
      p.position.set(Math.cos(angle) * 0.15, 0.01, Math.sin(angle) * 0.15);
      p.rotation.y = -angle + Math.PI / 2;
      p.rotation.x = 0.08;
      head.add(p);
    }
    head.rotation.x = 0.25;
  } else {
    const colors = ["#bae6fd", "#ffffff", "#ddd6fe"];
    const offsets = [
      [0, 0.14, 0],
      [0.11, 0.05, 0.08],
      [-0.11, 0.07, -0.06],
      [0.06, -0.02, -0.1],
      [-0.08, 0.12, 0.09],
    ];
    offsets.forEach(([ox, oy, oz], idx) => {
      const mini = new THREE.Group();
      mini.position.set(ox, oy, oz);
      const bMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colors[idx % colors.length]),
        roughness: 0.36,
      });
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), bMat);
        pet.scale.set(1, 0.48, 1);
        pet.position.set(Math.cos(a) * 0.042, 0, Math.sin(a) * 0.042);
        mini.add(pet);
      }
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        new THREE.MeshStandardMaterial({ color: "#f4d58d" })
      );
      mini.add(dot);
      head.add(mini);
    });
  }

  return { flowerRoot, head };
}

/**
 * Blue & White Vase + Bouquet Assembly featuring Hyacinths & Garden Unlock Charm.
 */
export function createBouquet() {
  const root = new THREE.Group();
  root.name = "BouquetRoot";

  const vasePoints = [
    new THREE.Vector2(0.0, -1.35),
    new THREE.Vector2(0.56, -1.35),
    new THREE.Vector2(0.76, -0.78),
    new THREE.Vector2(0.68, -0.15),
    new THREE.Vector2(0.45, 0.35),
    new THREE.Vector2(0.56, 0.58),
  ];

  const vaseMat = new THREE.MeshPhysicalMaterial({
    color: "#a5c1e5", roughness: 0.31, metalness: 0.07,
    clearcoat: 0.66, clearcoatRoughness: 0.24,
  });

  const profile = new THREE.SplineCurve(vasePoints).getPoints(32);
  const vaseGeometry = new THREE.LatheGeometry(profile, 72);
  const position = vaseGeometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const angle = Math.atan2(position.getZ(i), position.getX(i));
    const flute = 1 + Math.cos(angle * 18) * 0.032;
    position.setX(i, position.getX(i) * flute);
    position.setZ(i, position.getZ(i) * flute);
  }
  vaseGeometry.computeVertexNormals();
  const vaseMesh = new THREE.Mesh(vaseGeometry, vaseMat);
  root.add(vaseMesh);

  const wrapping = new THREE.Group();
  const tissue = new THREE.MeshPhysicalMaterial({
    color: "#eee7fb", side: THREE.DoubleSide, roughness: 0.77,
    sheen: 0.33, sheenColor: new THREE.Color("#fff5fa"),
  });
  const tissueBlue = tissue.clone();
  tissueBlue.color.set("#b6caeb");
  for (let i = 0; i < 9; i++) {
    const paper = new THREE.Mesh(sculptSurface(18, 9, (u, v) => {
      const t = (v - 0.5) * (0.56 + u * 0.49);
      const radius = 0.57 + u * 0.30 - Math.sin(u * 3.4) * 0.10;
      const fold = 0.027 * Math.sin(v * Math.PI * 3) * u;
      const tall = i === 0 || i === 8 ? 0.59 : 0.39 + (i % 3) * 0.07;
      return [
        Math.sin(t) * (radius + fold),
        0.31 + u * (tall + Math.cos(v * 4.1) * 0.16) - u * u * 0.07,
        Math.cos(t) * (radius + fold),
      ];
    }), i % 3 ? tissue : tissueBlue);
    paper.rotation.y = 0.67 + (i / 8) * (Math.PI * 2 - 1.34);
    wrapping.add(paper);
  }
  wrapping.scale.setScalar(0.001);
  root.add(wrapping);

  const silverMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#f1f5f9"),
    roughness: 0.22,
    metalness: 0.78,
  });

  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.032, 12, 36),
    silverMat
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.58;
  root.add(rimRing);

  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, 0.22, 0);

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#7cc2fb"),
    emissive: new THREE.Color("#224e82"),
    emissiveIntensity: 0.2,
    roughness: 0.28,
    metalness: 0.28,
  });

  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.53, 0.18, 32, 1, true),
    ribbonMat
  );
  ribbonGroup.add(sash);

  const bow = new THREE.Group();
  bow.position.set(0, 0, 0.5);

  ribbonMat.side = THREE.DoubleSide;
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(makeRibbonLoop(0.27, 0.11, 0.105, side), ribbonMat);
    loop.rotation.x = -1.36;
    loop.rotation.z = -0.09;
    bow.add(loop);
  }

  const bowKnot = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 12),
    silverMat
  );
  bow.add(bowKnot);

  const tailGeom = new THREE.BoxGeometry(0.06, 0.34, 0.015);
  const leftTail = new THREE.Mesh(tailGeom, ribbonMat);
  leftTail.position.set(-0.07, -0.19, 0.02);
  leftTail.rotation.z = -0.24;
  bow.add(leftTail);

  const rightTail = new THREE.Mesh(tailGeom, ribbonMat);
  rightTail.position.set(0.07, -0.19, 0.02);
  rightTail.rotation.z = 0.24;
  bow.add(rightTail);

  // Special silver star charm unlocked from Hyacinth Garden
  const silverCharm = new THREE.Mesh(
    facetedStar(0.095, 5, 0.30),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ebf1fc"),
      emissive: new THREE.Color("#8baddc"),
      emissiveIntensity: 0.45,
      metalness: 0.8,
      roughness: 0.15,
    })
  );
  silverCharm.position.set(0, -0.22, 0.08);
  silverCharm.visible = false;
  bow.add(silverCharm);

  ribbonGroup.add(bow);
  root.add(ribbonGroup);

  const vaseGlow = new THREE.PointLight("#bae6fd", 1.2, 6, 1.5);
  vaseGlow.position.set(0, 0.9, 0.4);
  root.add(vaseGlow);

  const flowersGroup = new THREE.Group();
  root.add(flowersGroup);

  const activeFlowers = [];

  function addFlower(type, reducedMotion) {
    const idx = activeFlowers.length;
    const slot = getBouquetSlot(idx);
    const { flowerRoot, head } = createFlowerMesh(type);

    flowerRoot.position.set(slot.x * 0.45, -0.18, slot.z * 0.45);
    flowerRoot.rotation.set(slot.tiltX, idx * 0.8, slot.tiltZ);
    const targetScaleY = slot.height / 1.65;
    flowerRoot.scale.set(0.01, 0.01, 0.01);

    flowersGroup.add(flowerRoot);

    if (idx === 0) gsap.to(wrapping.scale, {
      x: 1, y: 1, z: 1, duration: reducedMotion ? 0 : 0.7, ease: "power2.out",
    });
    gsap.to(flowerRoot.scale, {
      x: slot.scale,
      y: targetScaleY,
      z: slot.scale,
      duration: reducedMotion ? 0 : 0.77,
      ease: "power2.out",
    });

    gsap.fromTo(
      head.scale,
      { x: 0.22, y: 0.43, z: 0.22 },
      {
        x: 1,
        y: 1,
        z: 1,
        duration: reducedMotion ? 0 : 0.92,
        delay: reducedMotion ? 0 : 0.18,
        ease: "back.out(1.28)",
      }
    );

    activeFlowers.push({
      flowerRoot, head,
      baseRotX: slot.tiltX,
      baseRotZ: slot.tiltZ,
      phase: idx * 0.95,
    });

    const worldPos = new THREE.Vector3(slot.x * 0.7, 1.45, slot.z * 0.7);
    root.localToWorld(worldPos);
    return worldPos;
  }

  function setCharmUnlocked(unlocked) {
    silverCharm.visible = Boolean(unlocked);
  }

  function finishAnimation(reducedMotion) {
    gsap.fromTo(
      ribbonGroup.scale,
      { x: 0.92, y: 0.92, z: 0.92 },
      { x: 1.08, y: 1.08, z: 1.08, duration: reducedMotion ? 0 : 0.75, ease: "back.out(1.5)" }
    );
    gsap.to(vaseGlow, { intensity: 2.3, duration: reducedMotion ? 0 : 0.8 });
  }

  function stopAnimation() {
    gsap.killTweensOf([ribbonGroup.scale, wrapping.scale, vaseGlow]);
    for (const { flowerRoot, head } of activeFlowers) gsap.killTweensOf([flowerRoot.scale, head.scale]);
  }

  function clearFlowers() {
    stopAnimation();
    for (const { flowerRoot } of activeFlowers) disposeObjects(flowerRoot);
    activeFlowers.length = 0;
    flowersGroup.clear();
    wrapping.scale.setScalar(0.001);
    ribbonGroup.scale.setScalar(1);
    vaseGlow.intensity = 1.2;
  }

  function update(elapsed) {
    activeFlowers.forEach((item) => {
      item.flowerRoot.rotation.x =
        item.baseRotX + Math.sin(elapsed * 1.4 + item.phase) * 0.035;
      item.flowerRoot.rotation.z =
        item.baseRotZ + Math.cos(elapsed * 1.15 + item.phase) * 0.035;
    });
    if (silverCharm.visible) {
      silverCharm.rotation.y = elapsed * 1.5;
    }
  }

  return {
    root,
    addFlower,
    setCharmUnlocked,
    finishAnimation,
    clearFlowers,
    stopAnimation,
    update,
  };
}
