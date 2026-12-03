import * as THREE from "three";

/**
 * Builds an interactive Blue & White 3D gift box with silver-champagne ribbons,
 * sculpted bow, hinged lid, and soft icy-blue/gold inner light.
 */
export function createGiftBox() {
  const root = new THREE.Group();
  root.name = "GiftBoxRoot";

  const boxMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#9fd0fa"),
    roughness: 0.38,
    metalness: 0.1,
  });

  const lidMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#f5faff"),
    roughness: 0.32,
    metalness: 0.12,
  });

  const ribbonMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#e8f2ff"),
    emissive: new THREE.Color("#5b8cc7"),
    emissiveIntensity: 0.24,
    roughness: 0.22,
    metalness: 0.72,
  });

  const trimMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#f4d58d"),
    emissive: new THREE.Color("#6b521a"),
    emissiveIntensity: 0.16,
    roughness: 0.24,
    metalness: 0.7,
  });

  const innerGlowMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#dbeafe"),
    transparent: true,
    opacity: 0.0,
  });

  const baseGroup = new THREE.Group();
  const bodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.55, 2.15),
    boxMaterial
  );
  bodyMesh.position.y = -0.15;
  baseGroup.add(bodyMesh);

  const trimMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.1, 2.2),
    trimMaterial
  );
  trimMesh.position.y = -0.88;
  baseGroup.add(trimMesh);

  const ribbonFrontBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 1.57, 2.21),
    ribbonMaterial
  );
  ribbonFrontBack.position.y = -0.15;
  baseGroup.add(ribbonFrontBack);

  const ribbonLeftRight = new THREE.Mesh(
    new THREE.BoxGeometry(2.21, 1.57, 0.32),
    ribbonMaterial
  );
  ribbonLeftRight.position.y = -0.15;
  baseGroup.add(ribbonLeftRight);

  const innerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 1.85),
    innerGlowMaterial
  );
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = 0.63;
  baseGroup.add(innerGlow);

  const innerPointLight = new THREE.PointLight("#bae6fd", 0, 7, 1.6);
  innerPointLight.position.set(0, 0.55, 0);
  baseGroup.add(innerPointLight);

  root.add(baseGroup);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.64, -1.12);

  const lidContent = new THREE.Group();
  lidContent.position.set(0, 0.18, 1.12);

  const lidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.34, 0.42, 2.34),
    lidMaterial
  );
  lidContent.add(lidMesh);

  const lidRibbonA = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.44, 2.38),
    ribbonMaterial
  );
  lidContent.add(lidRibbonA);

  const lidRibbonB = new THREE.Mesh(
    new THREE.BoxGeometry(2.38, 0.44, 0.34),
    ribbonMaterial
  );
  lidContent.add(lidRibbonB);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.3, 0);

  const loopGeom = new THREE.TorusGeometry(0.32, 0.085, 14, 32);
  [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((angle) => {
    const loop = new THREE.Mesh(loopGeom, ribbonMaterial);
    loop.rotation.y = angle + Math.PI / 4;
    loop.rotation.x = Math.PI / 3.2;
    loop.scale.set(1.15, 0.72, 0.68);
    loop.position.set(
      Math.sin(angle + Math.PI / 4) * 0.24,
      0.14,
      Math.cos(angle + Math.PI / 4) * 0.24
    );
    bowGroup.add(loop);
  });

  const knot = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    trimMaterial
  );
  knot.scale.set(1, 0.78, 1);
  knot.position.y = 0.1;
  bowGroup.add(knot);

  lidContent.add(bowGroup);
  lidPivot.add(lidContent);
  root.add(lidPivot);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(1.35, 1.85, 48),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#bae6fd"),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -1.12;
  root.add(halo);

  return {
    root,
    baseGroup,
    lidPivot,
    innerGlowMaterial,
    innerPointLight,
    halo,
    hitMeshes: [bodyMesh, lidMesh, ribbonFrontBack, ribbonLeftRight],
  };
}
