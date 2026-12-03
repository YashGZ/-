import * as THREE from "three";
import { createButterflyKit } from "./createButterfly";
import { createHeartGeometry, createPetalGeometry } from "./createMaterialsAndGeometries";
import { seededRandom } from "./scenicMaterials";

const tau = Math.PI * 2;
const petalModes = new Set(["intro", "opening", "dreamworld", "catchgame", "garden", "bouquet", "cake", "finale"]);
const denseModes = new Set(["intro", "opening", "dreamworld", "garden", "finale"]);
const gardenModes = new Set(["dreamworld", "garden", "catchgame"]);

export function createAtmosphere(quality) {
  const root = new THREE.Group();
  const random = seededRandom(91925);
  const counts = quality === "high" ? [170, 11, 30, 9, 460] : quality === "medium" ? [117, 8, 20, 6, 300] : [75, 5, 11, 4, 160];
  const [starCount, butterflyCount, petalCount, heartCount, maxParticles] = counts;
  const starPositions = new Float32Array(starCount * 3);
  const starSize = new Float32Array(starCount);
  const starPhase = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    starPositions.set([(random() - .5) * 37, (random() - .31) * 15, -4 - random() * 20], i * 3);
    starSize[i] = random() ** 3 * 1.85 + 0.34;
    starPhase[i] = random() * tau;
  }
  const starlight = new THREE.BufferGeometry();
  starlight.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  starlight.setAttribute("size", new THREE.BufferAttribute(starSize, 1));
  starlight.setAttribute("phase", new THREE.BufferAttribute(starPhase, 1));
  const starsMaterial = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, density: { value: 1 }, pixelRatio: { value: 1 } },
    vertexShader: [
      "attribute float size; attribute float phase;",
      "uniform float time; uniform float density; uniform float pixelRatio;",
      "varying float alpha; varying float glint;",
      "void main() {",
      "  vec4 p = modelViewMatrix * vec4(position, 1.0);",
      "  p.y += sin(time * .23 + phase) * .15;",
      "  gl_Position = projectionMatrix * p;",
      "  gl_PointSize = clamp(size * (44.0 / -p.z), 1.4, 11.0) * pixelRatio;",
      "  glint = smoothstep(.6, 1.8, size);",
      "  alpha = density * (0.42 + sin(time * (0.55 + size * 0.42) + phase) * 0.26);",
      "}",
    ].join("\n"),
    fragmentShader: [
      "varying float alpha; varying float glint;",
      "void main() {",
      "  vec2 p = abs(gl_PointCoord * 2.0 - 1.0);",
      "  float core = exp(-13.0 * dot(p, p));",
      "  float ray = max(0., 1. - p.x - p.y * 8.) + max(0., 1. - p.y - p.x * 8.);",
      "  gl_FragColor = vec4(mix(vec3(.60, .76, 1.), vec3(1., .89, .75), glint), min(1., core + ray * glint * .38) * alpha);",
      "}",
    ].join("\n"),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starlight, starsMaterial);
  root.add(stars);

  const shootGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.8, 0.74, 0),
  ]);
  shootGeometry.setAttribute("color", new THREE.Float32BufferAttribute([0.9, 0.93, 1, 0.04, 0.07, 0.15], 3));
  const shootMat = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const shootingStar = new THREE.Line(shootGeometry, shootMat);
  root.add(shootingStar);
  let shootTimer = 4;
  let shootActive = 0;

  const petalGeometry = createPetalGeometry();
  const heartGeometry = createHeartGeometry(0.63);
  const petalMats = ["#d7daf8", "#80acd9", "#f0e3ed", "#cfdef4"].map((color) => new THREE.MeshStandardMaterial({
    color, roughness: 0.62, side: THREE.DoubleSide,
  }));
  const heartMat = new THREE.MeshPhysicalMaterial({ color: "#ebcce5", roughness: 0.42, clearcoat: 0.28 });
  const petalLayer = new THREE.Group();
  const petals = [];
  for (let i = 0; i < petalCount + heartCount; i++) {
    const heart = i >= petalCount;
    const mesh = new THREE.Mesh(heart ? heartGeometry : petalGeometry, heart ? heartMat : petalMats[i % 4]);
    const x = (random() - 0.5) * 17;
    mesh.position.set(x, (random() - .50) * 11, 0.5 - random() * 13);
    mesh.scale.setScalar(heart ? 0.11 + random() * 0.14 : 0.11 + random() * 0.29);
    petalLayer.add(mesh);
    petals.push({
      mesh, x, heart, speed: 0.13 + random() * 0.42,
      drift: 0.25 + random() * 0.5, phase: random() * tau,
    });
  }
  root.add(petalLayer);

  const makeButterfly = createButterflyKit();
  const butterflies = Array.from({ length: butterflyCount }, (_, i) => {
    const butterfly = makeButterfly(i);
    const size = i === 0 ? 0.36 : 0.19 + random() * 0.14;
    butterfly.group.scale.setScalar(size);
    root.add(butterfly.group);
    return {
      ...butterfly, phase: i / butterflyCount * tau, flap: random() * tau, speed: 0.24 + random() * 0.18,
      radiusX: 3.2 + random() * 4.1, radiusY: 1.1 + random() * 2.1, centerZ: -0.8 - random() * 6,
      boost: 0, landing: 0, turn: new THREE.Quaternion(),
    };
  });
  const butterflyHitMeshes = butterflies.map((butterfly) => butterfly.hit);
  const rotation = new THREE.Euler();
  const restPoint = new THREE.Vector3();

  function flutterButterfly(index) {
    const butterfly = butterflies[index];
    if (!butterfly?.group.visible) return null;
    butterfly.boost = 1.7;
    return butterfly.group.position.clone();
  }

  const burstGeom = new THREE.BufferGeometry();
  const positions = new Float32Array(maxParticles * 3);
  const colors = new Float32Array(maxParticles * 3);
  const velocities = new Float32Array(maxParticles * 3);
  const life = new Float32Array(maxParticles);
  const decay = new Float32Array(maxParticles);
  const size = new Float32Array(maxParticles);
  const shape = new Float32Array(maxParticles);
  burstGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  burstGeom.setAttribute("tint", new THREE.BufferAttribute(colors, 3));
  burstGeom.setAttribute("life", new THREE.BufferAttribute(life, 1).setUsage(THREE.DynamicDrawUsage));
  burstGeom.setAttribute("size", new THREE.BufferAttribute(size, 1));
  burstGeom.setAttribute("shape", new THREE.BufferAttribute(shape, 1));
  const burstMat = new THREE.ShaderMaterial({
    uniforms: { pixelRatio: { value: 1 } },
    vertexShader: [
      "attribute vec3 tint; attribute float life; attribute float size; attribute float shape;",
      "uniform float pixelRatio; varying vec3 vTint; varying float vAge; varying float vShape;",
      "void main() {",
      "  vec4 view = modelViewMatrix * vec4(position, 1.);",
      "  gl_Position = life > 0. ? projectionMatrix * view : vec4(3., 3., 3., 1.);",
      "  gl_PointSize = clamp(size * (12. / -view.z), 1., 29.) * pixelRatio;",
      "  vTint = tint; vAge = life; vShape = shape;",
      "}",
    ].join("\n"),
    fragmentShader: [
      "varying vec3 vTint; varying float vAge; varying float vShape;",
      "void main() {",
      "  vec2 p = abs(gl_PointCoord * 2. - 1.);",
      "  float core = exp(-7.2 * dot(p, p));",
      "  float rays = max(0., 1. - p.x - p.y * 11.) + max(0., 1. - p.y - p.x * 11.);",
      "  float pin = smoothstep(.39, .50, .50 - length(p) * .25);",
      "  float light = mix(core, core * .50 + min(1., rays) * .57, vShape) + pin * .30;",
      "  gl_FragColor = vec4(vTint, light * smoothstep(0., .58, vAge));",
      "}",
    ].join("\n"),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const sparkles = new THREE.Points(burstGeom, burstMat);
  sparkles.frustumCulled = false;
  root.add(sparkles);
  let cursor = 0;
  let active = false;

  function spawnBurst(origin, count = 85, range = [2.2, 5.2], palette = ["#bae6fd", "#ffffff", "#93c5fd", "#f4d58d"], radial = false) {
    const colorsLinear = palette.map((hex) => new THREE.Color(hex));
    const particleCount = Math.ceil(count * (quality === "low" ? 0.56 : quality === "medium" ? 0.82 : 1));
    for (let i = 0; i < particleCount; i++) {
      const index = cursor;
      cursor = (cursor + 1) % maxParticles;
      const angle = random() * tau;
      const polar = random() * 2 - 1;
      const radius = Math.sqrt(1 - polar * polar);
      const speed = range[0] + random() * (range[1] - range[0]);
      const offset = index * 3;
      positions.set([origin.x, origin.y, origin.z], offset);
      velocities.set([
        Math.cos(angle) * radius * speed,
        radial ? Math.sin(angle) * radius * speed : Math.abs(Math.sin(angle) * radius * speed) + 0.85,
        polar * speed * (radial ? 0.40 : 0.60),
      ], offset);
      const color = colorsLinear[i % colorsLinear.length];
      colors.set([Math.sqrt(color.r), Math.sqrt(color.g), Math.sqrt(color.b)], offset);
      life[index] = 1;
      decay[index] = 0.52 + random() * 0.91;
      size[index] = 2.3 + random() ** 2 * 10.5;
      shape[index] = i % 3 ? 0 : 1;
    }
    for (const key of ["tint", "size", "shape"]) burstGeom.attributes[key].needsUpdate = true;
    active = true;
  }

  function spawnFirework(origin) {
    spawnBurst(origin, 118, [1.55, 4.2], ["#e3c7a6", "#f7e8e8", "#9ac8ff", "#b7aadf"], true);
  }

  function update(dt, elapsed, scene, portrait, reducedMotion, dpr) {
    const time = reducedMotion ? 0 : elapsed;
    starsMaterial.uniforms.time.value = time;
    starsMaterial.uniforms.density.value = denseModes.has(scene) ? 0.92 : 0.49;
    starsMaterial.uniforms.pixelRatio.value = dpr;
    burstMat.uniforms.pixelRatio.value = dpr;
    stars.rotation.y = Math.sin(time * 0.095) * 0.045;

    if (!reducedMotion && denseModes.has(scene)) {
      shootTimer -= dt;
      if (shootTimer <= 0) {
        shootTimer = 5.5 + random() * 6;
        shootActive = 1.0;
        shootingStar.position.set((random() - .24) * 10, 4 + random() * 2.2, -13);
      }
      shootActive = Math.max(0, shootActive - dt * 1.2);
      shootingStar.position.x -= dt * 9.2;
      shootingStar.position.y -= dt * 3.8;
      shootMat.opacity = Math.sin(shootActive * Math.PI) * 0.83;
    } else shootMat.opacity = 0;

    petalLayer.visible = petalModes.has(scene);
    if (petalLayer.visible) {
      for (const petal of petals) {
        petal.mesh.visible = !petal.heart || scene === "intro" || scene === "opening" || scene === "finale";
        petal.mesh.position.x = petal.x + Math.sin(time * 0.68 + petal.phase) * petal.drift;
        if (reducedMotion) continue;
        petal.mesh.position.y += petal.speed * dt * (petal.heart ? 1 : -1);
        petal.mesh.rotation.set(time * petal.drift + petal.phase, time * 0.76, Math.sin(time + petal.phase) * 0.6);
        if (petal.mesh.position.y > 6) petal.mesh.position.y = -5.5;
        if (petal.mesh.position.y < -5.5) petal.mesh.position.y = 6;
      }
    }

    for (const [i, butterfly] of butterflies.entries()) {
      const { group, turn, phase, speed, radiusX, radiusY, centerZ, left, right } = butterfly;
      group.visible = i < (denseModes.has(scene) ? butterflyCount : 3);
      if (!group.visible) continue;
      butterfly.boost = Math.max(0, butterfly.boost - dt * 1.22);
      const t = time * speed + phase;
      const horizontal = portrait ? 0.64 : 1;
      group.position.set(
        Math.sin(t) * radiusX * horizontal,
        Math.sin(t * 1.47 + phase) * radiusY + 0.32 + butterfly.boost * 0.92,
        centerZ + Math.cos(t * 0.75) * 1.48,
      );
      const approach = gardenModes.has(scene) && i < 3 && !butterfly.boost
        ? THREE.MathUtils.smoothstep(Math.sin(time * 0.34 + phase), 0.54, 0.96) : 0;
      butterfly.landing = THREE.MathUtils.damp(butterfly.landing, approach, 2, dt);
      restPoint.set((i % 2 ? -1 : 1) * (2.45 + i * 0.52) * horizontal, -1.16 + i * 0.13, 1.06 - i * 0.74);
      group.position.lerp(restPoint, butterfly.landing);
      const speedX = Math.cos(t) * radiusX;
      rotation.set(
        0.16 + Math.sin(t * 1.47 + phase) * 0.30 + butterfly.landing * 0.7,
        speedX * 0.085 * (1 - butterfly.landing),
        Math.sin(t) * 0.45 * (1 - butterfly.landing),
      );
      turn.setFromEuler(rotation);
      group.quaternion.slerp(turn, 1 - Math.exp(-dt * 6));
      butterfly.flap += (8.2 + i * 0.23 + butterfly.boost * 6) * dt * (reducedMotion ? 0 : 1);
      const flap = THREE.MathUtils.lerp(Math.sin(butterfly.flap) * 0.91 + 0.25, 1.0 + 0.14 * Math.sin(time * 2.9), butterfly.landing);
      right.rotation.y = flap;
      left.rotation.y = -flap;
      right.rotation.z = -Math.sin(butterfly.flap - 0.4) * 0.10;
      left.rotation.z = -right.rotation.z;
    }

    if (!active) return;
    active = false;
    const drag = Math.exp(-dt * 0.77);
    for (let i = 0; i < maxParticles; i++) {
      if (life[i] <= 0) continue;
      life[i] = Math.max(0, life[i] - decay[i] * dt);
      if (life[i] <= 0) continue;
      active = true;
      const start = i * 3;
      velocities[start] *= drag;
      velocities[start + 1] = velocities[start + 1] * drag - 1.36 * dt;
      velocities[start + 2] *= drag;
      positions[start] += velocities[start] * dt;
      positions[start + 1] += velocities[start + 1] * dt;
      positions[start + 2] += velocities[start + 2] * dt;
    }
    burstGeom.attributes.life.needsUpdate = true;
    burstGeom.attributes.position.needsUpdate = true;
  }

  return { root, butterflyHitMeshes, flutterButterfly, spawnBurst, spawnFirework, update };
}
