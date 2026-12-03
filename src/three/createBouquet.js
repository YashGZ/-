import * as THREE from "three";
import gsap from "gsap";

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

/**
 * Builds a signature Hyacinth flower spike (Blue or White) with dense spiral florets.
 */
function buildHyacinthHead(head, isBlue) {
  const palette = isBlue
    ? ["#6cb8ff", "#8ccbff", "#a8dcff"]
    : ["#ffffff", "#eef7ff", "#dceeff"];

  const floretGeom = new THREE.SphereGeometry(0.048, 8, 8);
  const centerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isBlue ? "#dff0ff" : "#f4d58d"),
    roughness: 0.35,
  });

  // Central green spike tip
  const spike = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.026, 0.54, 8),
    new THREE.MeshStandardMaterial({ color: "#5f9870", roughness: 0.6 })
  );
  spike.position.y = 0.22;
  head.add(spike);

  // 22 spiral star-shaped floret clusters along the spike
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const angle = i * 2.39996;
    const radius = 0.085 * (1 - t * 0.45) + 0.028;
    const y = -0.02 + t * 0.46;

    const floret = new THREE.Group();
    floret.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette[i % palette.length]),
      emissive: new THREE.Color(isBlue ? "#2d68a8" : "#93c5fd"),
      emissiveIntensity: isBlue ? 0.16 : 0.1,
      roughness: 0.32,
    });

    for (let p = 0; p < 4; p++) {
      const pa = (p / 4) * Math.PI * 2;
      const pet = new THREE.Mesh(floretGeom, mat);
      pet.scale.set(0.85, 0.55, 1.25);
      pet.position.set(Math.cos(pa) * 0.028, 0, Math.sin(pa) * 0.028);
      floret.add(pet);
    }

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), centerMat);
    floret.add(core);
    head.add(floret);
  }
}

function createFlowerMesh(type) {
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
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.03, stemHeight, 10),
    stemMat
  );
  stem.position.y = stemHeight / 2;
  flowerRoot.add(stem);

  const leafGeom = new THREE.SphereGeometry(0.11, 10, 8);
  leafGeom.scale(0.45, 1.55, 0.18);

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

  if (type === "blueHyacinth") {
    buildHyacinthHead(head, true);
  } else if (type === "whiteHyacinth") {
    buildHyacinthHead(head, false);
  } else if (type === "rose") {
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

  const vaseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#dbeafe"),
    roughness: 0.18,
    metalness: 0.16,
    transparent: true,
    opacity: 0.74,
    side: THREE.DoubleSide,
  });

  const vaseMesh = new THREE.Mesh(new THREE.LatheGeometry(vasePoints, 36), vaseMat);
  root.add(vaseMesh);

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

  const bowLoopGeom = new THREE.TorusGeometry(0.16, 0.042, 10, 24);
  const leftLoop = new THREE.Mesh(bowLoopGeom, ribbonMat);
  leftLoop.position.set(-0.14, 0.02, 0);
  leftLoop.rotation.set(0.25, 0.4, 0.35);
  leftLoop.scale.set(1.2, 0.75, 0.7);
  bow.add(leftLoop);

  const rightLoop = new THREE.Mesh(bowLoopGeom, ribbonMat);
  rightLoop.position.set(0.14, 0.02, 0);
  rightLoop.rotation.set(0.25, -0.4, -0.35);
  rightLoop.scale.set(1.2, 0.75, 0.7);
  bow.add(rightLoop);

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
    new THREE.OctahedronGeometry(0.1, 0),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f4d58d"),
      emissive: new THREE.Color("#bae6fd"),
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

  function addFlower(type) {
    const idx = activeFlowers.length;
    const slot = getBouquetSlot(idx);
    const { flowerRoot, head } = createFlowerMesh(type);

    flowerRoot.position.set(slot.x * 0.45, -0.18, slot.z * 0.45);
    flowerRoot.rotation.set(slot.tiltX, idx * 0.8, slot.tiltZ);
    const targetScaleY = slot.height / 1.65;
    flowerRoot.scale.set(0.01, 0.01, 0.01);

    flowersGroup.add(flowerRoot);

    gsap.to(flowerRoot.scale, {
      x: slot.scale,
      y: targetScaleY,
      z: slot.scale,
      duration: 0.85,
      ease: "back.out(1.5)",
    });

    gsap.fromTo(
      head.scale,
      { x: 0.15, y: 0.15, z: 0.15 },
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.95,
        delay: 0.12,
        ease: "elastic.out(1, 0.65)",
      }
    );

    activeFlowers.push({
      flowerRoot,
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

  function finishAnimation() {
    gsap.fromTo(
      ribbonGroup.scale,
      { x: 0.92, y: 0.92, z: 0.92 },
      { x: 1.08, y: 1.08, z: 1.08, duration: 0.75, ease: "elastic.out(1, 0.55)" }
    );
    gsap.to(vaseGlow, { intensity: 2.3, duration: 0.8 });
  }

  function clearFlowers() {
    activeFlowers.length = 0;
    while (flowersGroup.children.length > 0) {
      const child = flowersGroup.children[0];
      flowersGroup.remove(child);
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    ribbonGroup.scale.set(1, 1, 1);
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
    update,
  };
}
