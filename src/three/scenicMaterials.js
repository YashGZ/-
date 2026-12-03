import * as THREE from "three";

export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function canvasMap(size, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d"), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makePaper() {
  return canvasMap(512, (ctx, size) => {
    const random = seededRandom(82);
    const paper = ctx.createLinearGradient(0, 0, size, size);
    paper.addColorStop(0, "#77a6d8");
    paper.addColorStop(0.48, "#c2dbf3");
    paper.addColorStop(1, "#6395ce");
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 28000; i++) {
      ctx.fillStyle = random() > 0.5 ? "#ffffff12" : "#17335812";
      ctx.fillRect(random() * size, random() * size, 1 + random() * 3, 1);
    }

    for (let y = -20; y < size + 45; y += 64) {
      for (let x = -20; x < size + 45; x += 64) {
        const offset = (y + 20) % 128 === 0 ? 32 : 0;
        ctx.save();
        ctx.translate(x + offset, y);
        ctx.strokeStyle = "#edf4ff81";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.quadraticCurveTo(1.5, -1.5, 7, 0);
        ctx.quadraticCurveTo(1.5, 1.5, 0, 9);
        ctx.quadraticCurveTo(-1.5, 1.5, -7, 0);
        ctx.quadraticCurveTo(-1.5, -1.5, 0, -9);
        ctx.stroke();
        ctx.fillStyle = "#ffefcf9c";
        ctx.fillRect(-0.8, -0.8, 1.6, 1.6);
        ctx.restore();
      }
    }
  });
}

export function makeSoftbox() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#6b82a7");
  const geometry = new THREE.PlaneGeometry(1, 1);
  const panels = [
    ["#f5e7d4", 3.2, [2, 4, 4], 6, 5],
    ["#cfe7ff", 2.1, [-4, 1, 0], 4, 6],
    ["#a8c7ff", 3.1, [1, 2, -4], 3, 6],
    ["#365481", 0.6, [0, -4, 1], 9, 7],
  ];
  for (const [color, intensity, position, width, height] of panels) {
    const panel = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
    }));
    panel.scale.set(width, height, 1);
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }
  return scene;
}

export function sculptSurface(rows, columns, sample) {
  const positions = [];
  const uv = [];
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = row / rows;
      const v = column / columns;
      positions.push(...sample(u, v));
      uv.push(u, v);
      if (row > 0 && column > 0) {
        const current = row * (columns + 1) + column;
        const above = current - columns - 1;
        indices.push(above - 1, current - 1, above, above, current - 1, current);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeRibbonLoop(length, height, width, flip = 1) {
  return sculptSurface(36, 8, (u, v) => {
    const angle = u * Math.PI * 2;
    const across = v - 0.5;
    const out = Math.sin(angle * 0.5);
    return [
      flip * (length * out + Math.sin(angle) * across * width * 0.4),
      height * (1 - Math.cos(angle)) * 0.5 + Math.sin(angle) * height * 0.6,
      Math.sin(angle) * width * 0.46 + across * width * (0.64 + out * 0.36),
    ];
  });
}

export function facetedStar(radius, points = 5, depth = 0.16) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const angle = Math.PI / 2 + i * Math.PI / points;
    const length = radius * (i % 2 ? 0.44 : 1);
    if (i === 0) shape.moveTo(Math.cos(angle) * length, Math.sin(angle) * length);
    else shape.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: radius * depth,
    bevelThickness: radius * 0.08,
    bevelSize: radius * 0.07,
    bevelSegments: 2,
    steps: 1,
    curveSegments: 1,
  });
  geometry.translate(0, 0, -radius * depth / 2);
  return geometry;
}

export function disposeObjects(root, extra = []) {
  const resources = new Set(extra);
  root.traverse((object) => {
    if (object.geometry) resources.add(object.geometry);
    if (object.isInstancedMesh) resources.add(object);
    if (!object.material) return;
    for (const material of [object.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value);
      }
      for (const uniform of Object.values(material.uniforms ?? {})) {
        if (uniform.value?.isTexture) resources.add(uniform.value);
      }
    }
  });
  for (const resource of resources) resource.dispose();
}
