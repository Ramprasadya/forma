import * as T from "three";
export type Add = (
  geometry: T.BufferGeometry,
  x: number,
  y: number,
  z: number,
  rx?: number,
  ry?: number,
  rz?: number,
  sx?: number,
  sy?: number,
  sz?: number,
) => T.Mesh;
export type Design = {
  palette: string[];
  build: (group: T.Group, add: Add, detail?: number) => void;
};

// A virtual studio with a broad key, a narrow strip and a cool backlight.
export function finish(colors: string[]) {
  const swatches = colors.map((hex) =>
    [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)),
  );
  function panel(x: number, y: number, w: number, h: number) {
    const d = Math.max(Math.abs(x) / w, Math.abs(y) / h);
    return 0.65 / (1 + Math.pow(d, 18)) + 0.35 * Math.exp(-d * d * 0.62);
  }
  return (x: number, y: number) => {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const u = 2 * x * z,
      v = 2 * y * z,
      w = 2 * z * z - 1;
    const t = T.MathUtils.clamp(
      4.25 + 2.25 * v + 1.85 * u - 1.15 * w + 1.1 * Math.sin(4 * x - 1.6 * y),
      0,
      7.999,
    );
    const i = Math.floor(t),
      f = t - i;
    const sky =
      0.45 +
      0.38 * (y * 0.75 - x * 0.35 + z * 0.55) +
      0.26 * Math.cos(v * 5 + u * 2);
    const broad =
      panel(u + 0.45, v - 0.72 - 0.24 * u, 0.52, 0.13) * Math.max(w, 0);
    const strip =
      panel(u - 0.8 + 0.17 * v, v - 0.05, 0.055, 0.65) * Math.max(0, w);
    const edge = panel(u + 0.52, v - 0.1, 0.13, 0.74) * Math.max(-w, 0);
    const rim = (1 - z) ** 3;
    const reflection = 1.35 * broad + 1.35 * strip + 0.9 * edge + 0.34 * rim;
    return swatches[i].map((c, j) => {
      const hue = c * (1 - f) + swatches[i + 1][j] * f;
      return Math.min(
        255,
        hue * (0.36 + 0.88 * sky) +
          reflection * (j === 0 ? 215 : 246) +
          rim * hue * 0.45,
      );
    });
  };
}

// Bake ambient visibility once. Each projection estimates which vertices
// can see a distant light. Area weighting softens the contact shadows.
function bakeVisibility(root: T.Group) {
  const side = 96,
    passes = 40;
  const depth = new Float32Array(side * side);
  const meshes: T.Mesh[] = [];
  root.traverse((object) => {
    if (object instanceof T.Mesh) meshes.push(object);
  });
  const samples = meshes
    .map((mesh) => {
      const { position, normal } = mesh.geometry.attributes;
      const normals = new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
      const shade = new T.BufferAttribute(
        new Float32Array(position.count * 3),
        3,
      );
      mesh.geometry.setAttribute("color", shade);
      return Array.from({ length: position.count }, (_, i) => ({
        p: new T.Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(mesh.matrixWorld),
        n: new T.Vector3()
          .fromBufferAttribute(normal, i)
          .applyMatrix3(normals)
          .normalize(),
        blocked: 0,
        total: 0,
        key: 0,
        z: 0,
        shade,
        i,
      }));
    })
    .flat();
  for (let i = 0; i < passes; i++) {
    const y = 1 - (2 * i + 1) / passes,
      r = Math.sqrt(1 - y * y),
      a = 2.39996 * i;
    const light = new T.Vector3(r * Math.cos(a), y, r * Math.sin(a));
    const right = new T.Vector3(light.z, 0, -light.x).normalize();
    const up = light.clone().cross(right);
    depth.fill(-Infinity);
    for (const s of samples) {
      const x = Math.round(48 + 38 * s.p.dot(right)),
        row = Math.round(48 + 38 * s.p.dot(up));
      s.key = row * side + x;
      s.z = s.p.dot(light);
      if (s.z > depth[s.key]) depth[s.key] = s.z;
    }
    for (const s of samples) {
      const weight = Math.max(0, s.n.dot(light)) * (1 + 0.55 * y);
      s.total += weight;
      if (depth[s.key] - s.z > 0.034) s.blocked += weight;
    }
  }
  for (const s of samples) {
    const value =
      Math.max(0.055, (1 - s.blocked / s.total) ** 1.75) *
      (0.86 + 0.14 * s.n.y);
    s.shade.setXYZ(s.i, value, value, value);
  }
  // Diffuse sparse projection noise across adjacent triangles.
  for (const mesh of meshes) {
    const {
      index,
      attributes: { color },
    } = mesh.geometry;
    if (!index) continue;
    const sum = new Float32Array(color.count),
      count = new Uint16Array(color.count);
    for (let pass = 0; pass < 5; pass++) {
      sum.fill(0);
      count.fill(0);
      for (let j = 0; j < index.count; j += 3) {
        const a = index.getX(j),
          b = index.getX(j + 1),
          c = index.getX(j + 2);
        const average = (color.getX(a) + color.getX(b) + color.getX(c)) / 3;
        sum[a] += average;
        sum[b] += average;
        sum[c] += average;
        count[a]++;
        count[b]++;
        count[c]++;
      }
      for (let j = 0; j < count.length; j++) {
        if (!count[j]) continue;
        const light = sum[j] / count[j];
        color.setXYZ(j, light, light, light);
      }
    }
  }
}
export function makeModel(
  design: Design,
  material: T.Material,
  bake = true,
  detail = 1,
) {
  const group = new T.Group();
  design.build(
    group,
    (geometry, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      mesh.scale.set(sx, sy, sz);
      group.add(mesh);
      return mesh;
    },
    detail,
  );
  const bounds = new T.Box3().setFromObject(group, true);
  const root = new T.Group();
  group.position.sub(bounds.getCenter(new T.Vector3()));
  root.add(group);
  const size = bounds.getSize(new T.Vector3());
  root.scale.setScalar(1.64 / Math.max(size.x, size.y));
  root.updateMatrixWorld();
  if (bake) bakeVisibility(root);
  return root;
}
