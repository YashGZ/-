import * as THREE from "three";
import { canvasMap, seededRandom } from "./scenicMaterials";

const outline = "M 0 .02 C .22 .39 .56 .70 .91 .68 C 1.02 .62 1.01 .40 .91 .25 C .85 .17 .73 .10 .67 .06 C .83 -.03 .85 -.19 .77 -.31 C .70 -.45 .54 -.54 .42 -.47 C .27 -.42 .15 -.28 0 -.05 Z";
const palettes = [
  ["#243a72", "#6eb2e7", "#edf7ff", "#b4def8"],
  ["#53618e", "#c9def4", "#fff6e8", "#f6f7ff"],
  ["#3e467a", "#a09fd7", "#f1e9ff", "#cfe3ff"],
];

export function paintButterflyWing(variant) {
  return canvasMap(256, (ctx, size) => {
    const [edge, middle, pearl, light] = palettes[variant % palettes.length];
    const shape = new Path2D(outline);
    ctx.translate(0, size * 0.55);
    ctx.scale(size * 0.985, -size * 0.78);
    ctx.clip(shape);
    const grade = ctx.createRadialGradient(0.28, 0.02, 0.03, 0.30, 0.08, 0.73);
    grade.addColorStop(0, pearl);
    grade.addColorStop(0.54, middle);
    grade.addColorStop(0.85, edge);
    grade.addColorStop(1, "#253456");
    ctx.fillStyle = grade;
    ctx.fillRect(-0.03, -0.64, 1.1, 1.38);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 0.064;
    ctx.stroke(shape);
    ctx.strokeStyle = pearl;
    ctx.lineWidth = 0.004;
    ctx.stroke(shape);

    const endpoints = [[.93,.63],[.96,.46],[.92,.31],[.82,.16],[.69,.07],[.78,-.14],[.70,-.36],[.54,-.46],[.41,-.43]];
    for (const [x, y] of endpoints) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(x * 0.38, y * 0.1, x * 0.68, y * 0.94 - 0.06, x, y);
      ctx.lineWidth = 0.009;
      ctx.strokeStyle = edge + "94";
      ctx.stroke();
      ctx.lineWidth = 0.0028;
      ctx.strokeStyle = light + "93";
      ctx.stroke();
    }
    const spots = [[.91,.59],[.92,.51],[.89,.42],[.85,.32],[.79,.22],[.74,-.11],[.74,-.20],[.68,-.30],[.60,-.37],[.51,-.41]];
    ctx.fillStyle = pearl;
    for (const [i, [x, y]] of spots.entries()) {
      ctx.beginPath();
      ctx.ellipse(x, y, 0.012 + (i % 3) * 0.003, 0.023, -0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    const random = seededRandom(411);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 ? "#f8fcff28" : "#1e315229";
      ctx.fillRect(random(), random() * 1.25 - 0.52, 0.004, 0.003);
    }
  });
}

export function createButterflyKit() {
  const wing = new THREE.PlaneGeometry(1.016, 1.28, 12, 12);
  const position = wing.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + 0.508;
    const y = position.getY(i) + 0.0641;
    position.setXYZ(i, x, y, Math.sin(x * Math.PI) * (0.12 - y * 0.08) - x * x * 0.09);
  }
  wing.computeVertexNormals();
  const wingMaterials = palettes.map((_, variant) => new THREE.MeshPhysicalMaterial({
    map: paintButterflyWing(variant), side: THREE.DoubleSide, alphaTest: 0.4, alphaToCoverage: true,
    roughness: 0.49, metalness: 0.07, iridescence: 0.32, iridescenceIOR: 1.43,
    sheen: 0.6, sheenColor: new THREE.Color("#c3d8fd"),
  }));
  const bodyGeometry = new THREE.SphereGeometry(1, 10, 7);
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: "#31466d", roughness: 0.56 });
  const antenna = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.013, 0.23, 0),
    new THREE.Vector3(0.08, 0.35, 0.018),
    new THREE.Vector3(0.15, 0.36, 0.035),
  ), 8, 0.006, 4, false);
  const hitGeometry = new THREE.PlaneGeometry(1.65, 0.94);
  const hitMaterial = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });

  return (index) => {
    const group = new THREE.Group();
    const material = wingMaterials[index % wingMaterials.length];
    const right = new THREE.Mesh(wing, material);
    const left = new THREE.Mesh(wing, material);
    left.scale.x = -1;
    group.add(right, left);

    for (const [y, length, width] of [[-0.13, 0.19, 0.036], [0.08, 0.12, 0.06], [0.22, 0.053, 0.042]]) {
      const segment = new THREE.Mesh(bodyGeometry, bodyMaterial);
      segment.position.set(0, y, 0.028);
      segment.scale.set(width, length, width * 0.86);
      group.add(segment);
    }
    for (const side of [-1, 1]) {
      const feeler = new THREE.Mesh(antenna, bodyMaterial);
      feeler.scale.x = side;
      group.add(feeler);
    }

    const hit = new THREE.Mesh(hitGeometry, hitMaterial);
    hit.userData.butterflyIndex = index;
    group.add(hit);
    return { group, left, right, hit };
  };
}
