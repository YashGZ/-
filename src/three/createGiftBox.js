import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createGlowTexture } from "./createMaterialsAndGeometries";
import { facetedStar, makePaper, makeRibbonLoop, sculptSurface } from "./scenicMaterials";

export function createGiftBox() {
  const root = new THREE.Group();
  root.name = "GiftBoxRoot";

  const paper = new THREE.MeshPhysicalMaterial({
    map: makePaper(), roughness: 0.67, clearcoat: 0.15, clearcoatRoughness: 0.45,
  });
  const lining = new THREE.MeshStandardMaterial({ color: "#47648e", roughness: 0.86 });
  const ivory = new THREE.MeshPhysicalMaterial({
    color: "#e7efff", roughness: 0.37, clearcoat: 0.48,
  });
  const satin = new THREE.MeshPhysicalMaterial({
    color: "#4d76b8", roughness: 0.34, metalness: 0.33, anisotropy: 0.68,
    sheen: 0.59, sheenColor: new THREE.Color("#d9e9ff"), side: THREE.DoubleSide,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: "#e3c290", metalness: 0.72, roughness: 0.32,
  });
  const glowMap = createGlowTexture(128);
  const innerGlowMaterial = new THREE.SpriteMaterial({
    map: glowMap, color: "#c8e3ff", opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const baseGroup = new THREE.Group();
  const addBox = (parent, size, position, material, radius = 0.035) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 2, radius), material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const hitMeshes = [
    addBox(baseGroup, [2.04, 0.16, 1.86], [0, -1.0, 0], paper),
    addBox(baseGroup, [2.04, 1.65, 0.105], [0, -0.18, 0.89], paper),
    addBox(baseGroup, [2.04, 1.65, 0.105], [0, -0.18, -0.89], paper),
    addBox(baseGroup, [0.105, 1.65, 1.72], [-0.97, -0.18, 0], paper),
    addBox(baseGroup, [0.105, 1.65, 1.72], [0.97, -0.18, 0], paper),
  ];
  addBox(baseGroup, [1.85, 0.04, 1.68], [0, -0.9, 0], lining);
  addBox(baseGroup, [2.055, 0.035, 1.88], [0, -1.04, 0], gold, 0.014);
  for (const z of [-0.95, 0.95]) addBox(baseGroup, [0.38, 1.72, 0.026], [0, -0.19, z], satin, 0.009);
  for (const x of [-1.025, 1.025]) addBox(baseGroup, [0.026, 1.72, 0.38], [x, -0.19, 0], satin, 0.009);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.64, -0.99);
  const lid = new THREE.Group();
  lid.position.set(0, 0.14, 0.99);
  lidPivot.add(lid);
  hitMeshes.push(addBox(lid, [2.18, 0.29, 1.99], [0, 0, 0], ivory, 0.065));
  addBox(lid, [1.96, 0.027, 1.76], [0, -0.146, 0], lining, 0.011);
  const lidMedallion = new THREE.Mesh(facetedStar(0.29, 4, 0.045), gold);
  lidMedallion.rotation.x = Math.PI / 2;
  lidMedallion.position.y = -0.169;
  lid.add(lidMedallion);
  addBox(lid, [2.15, 0.036, 1.97], [0, -0.12, 0], gold, 0.017);
  addBox(lid, [0.39, 0.023, 1.99], [0, 0.145, 0], satin, 0.009);
  addBox(lid, [2.19, 0.023, 0.39], [0, 0.158, 0], satin, 0.009);
  for (const z of [-0.995, 0.995]) addBox(lid, [0.39, 0.25, 0.025], [0, 0, z], satin, 0.01);
  for (const x of [-1.09, 1.09]) addBox(lid, [0.025, 0.25, 0.39], [x, 0, 0], satin, 0.01);

  const bow = new THREE.Group();
  bow.position.set(0, 0.19, 0);
  bow.rotation.y = -0.28;
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(makeRibbonLoop(0.69, 0.33, 0.31, side), satin);
    loop.rotation.y = side * 0.17;
    bow.add(loop);
    const innerLoop = new THREE.Mesh(makeRibbonLoop(0.43, 0.27, 0.21, side), satin);
    innerLoop.rotation.y = side * -1.03;
    bow.add(innerLoop);
    const tail = new THREE.Mesh(sculptSurface(24, 10, (u, v) => [
      side * (u * 0.26) + (v - 0.5) * 0.24,
      0.015 + Math.sin(u * Math.PI * 1.6) * 0.055 - Math.pow(u, 4) * 0.43,
      u * 1.1 - Math.pow(u, 14) * (1 - Math.abs(v - 0.5) * 2) * 0.10,
    ]), satin);
    bow.add(tail);
  }
  addBox(bow, [0.22, 0.15, 0.27], [0, 0.045, 0], satin, 0.07);
  const seal = new THREE.Mesh(facetedStar(0.11, 4, 0.32), gold);
  seal.position.set(0.07, -0.06, 0.19);
  seal.rotation.set(-0.24, 0.12, -0.20);
  bow.add(seal);
  lid.add(bow);

  const innerGlow = new THREE.Sprite(innerGlowMaterial);
  innerGlow.position.y = 0.53;
  innerGlow.scale.set(3.45, 3.45, 1);
  baseGroup.add(innerGlow);
  const innerPointLight = new THREE.PointLight("#bad9ff", 0, 6, 1.6);
  innerPointLight.position.y = 0.36;
  baseGroup.add(innerPointLight);
  root.add(baseGroup, lidPivot);
  return { root, lidPivot, innerGlowMaterial, innerPointLight, hitMeshes };
}
