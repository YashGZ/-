import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { sculptSurface } from "./scenicMaterials";

const up = new THREE.Vector3(0, 1, 0);

function petalSurface(detail) {
  return sculptSurface(detail ? 10 : 6, detail ? 6 : 4, (u, v) => {
    const side = v * 2 - 1;
    const flare = Math.pow(u, 1.8);
    const spread = 0.045 * (0.19 + Math.pow(Math.sin(Math.PI * u), 0.65));
    return [
      side * spread * (1 - 0.60 * u),
      0.10 * Math.sin(u * 2.1) - 0.018 * flare - side * side * 0.017 * u,
      0.020 + 0.115 * flare,
    ];
  });
}

function makeFlorets(first, last, detail) {
  const template = petalSurface(detail);
  const pieces = [];
  const stem = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const placement = new THREE.Matrix4();
  const scale = new THREE.Vector3();
  const color = new THREE.Color();
  for (let index = first; index < last; index++) {
    const t = index / 28;
    const angle = index * 2.399963;
    const radius = 0.084 * (1 - t * 0.64);
    stem.set(Math.cos(angle) * radius, t * 0.65, Math.sin(angle) * radius);
    direction.set(Math.cos(angle), 0.18 + t * 1.8, Math.sin(angle)).normalize();
    quaternion.setFromUnitVectors(up, direction);
    scale.setScalar((1.19 - t * 0.61) * (0.92 + 0.08 * Math.cos(index * 1.7)));
    placement.compose(stem, quaternion, scale);
    for (let petal = 0; petal < 6; petal++) {
      const blade = template.clone().rotateY(petal * Math.PI / 3).applyMatrix4(placement);
      const colors = [];
      const uv = blade.attributes.uv;
      for (let vert = 0; vert < uv.count; vert++) {
        const t = uv.getX(vert);
        color.setRGB(0.41 + t * 0.58, 0.52 + t * 0.48, 0.78 + t * 0.22);
        color.multiplyScalar(0.88 + 0.12 * Math.cos((uv.getY(vert) - 0.5) * Math.PI));
        colors.push(color.r, color.g, color.b);
      }
      blade.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      pieces.push(blade);
    }
  }
  const merged = mergeGeometries(pieces, false);
  template.dispose();
  pieces.forEach((piece) => piece.dispose());
  return merged;
}

export function createHyacinthKit(detail = true) {
  const stemCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.03, 0.50, 0.018),
    new THREE.Vector3(0.01, 0.83, 0),
    new THREE.Vector3(0, 1.58, 0),
  );
  const stem = new THREE.TubeGeometry(stemCurve, 21, 0.018, 7, false);
  const blade = sculptSurface(13, 8, (u, v) => {
    const across = v * 2 - 1;
    const width = Math.sin(Math.PI * Math.pow(u, 0.72)) * 0.094;
    return [
      across * width,
      u * 0.87 - u * u * u * 0.035,
      0.04 * u + u * u * 0.49 + across * across * width * 0.56,
    ];
  });
  const stalkMaterial = new THREE.MeshStandardMaterial({ color: "#4f7154", roughness: 0.69 });
  const leafMaterial = new THREE.MeshPhysicalMaterial({
    color: "#5e876e", roughness: 0.53, clearcoat: 0.18, side: THREE.DoubleSide,
  });
  const blossom = ["#779dec", "#fff8f6"].map((color) => new THREE.MeshPhysicalMaterial({
    color, vertexColors: true, side: THREE.DoubleSide, roughness: 0.47,
    sheen: 0.73, sheenColor: new THREE.Color("#eef0ff"), sheenRoughness: 0.67,
  }));
  const florets = makeFlorets(0, 29, detail);

  return (isBlue, withLeaves = true) => {
    const plant = new THREE.Group();
    const stalk = new THREE.Mesh(stem, stalkMaterial);
    plant.add(stalk);
    if (withLeaves) {
      for (let i = 0; i < 5; i++) {
        const foliage = new THREE.Mesh(blade, leafMaterial);
        foliage.rotation.set((i % 2) * 0.18, i * 2.399963, 0);
        foliage.position.y = i * 0.045;
        foliage.scale.setScalar(0.74 + (i % 3) * 0.14);
        plant.add(foliage);
      }
    }
    const crown = new THREE.Group();
    crown.add(new THREE.Mesh(florets, blossom[isBlue ? 0 : 1]));
    crown.position.y = 0.88;
    plant.add(crown);
    return { plant, crown };
  };
}
