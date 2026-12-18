import * as T from "three";
type Add = (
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
  build: (group: T.Group, add: Add) => void;
};

// Studio reflection gradient sampled by the surface normal.
export function finish(colors: string[]) {
  const stops = colors.map((hex) =>
    [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)),
  );
  return (x: number, y: number) => {
    const r = Math.min(1, Math.hypot(x, y));
    const t = Math.min(
      7.999,
      Math.max(
        0,
        4 + 3.95 * y + 1.32 * x + 0.83 * Math.sin(5 * x + 2 * y) + 1.3 * r * r,
      ),
    );
    const i = Math.floor(t),
      f = t - i;
    const shine =
      0.92 * Math.exp(-140 * (r - 0.966) ** 2) +
      0.7 * Math.exp(-85 * ((x + 0.45) ** 2 + (y - 0.53) ** 2));
    return stops[i].map((v, j) =>
      Math.min(
        255,
        (v * (1 - f) + stops[i + 1][j] * f) * (0.83 + 0.17 * y) + shine * 225,
      ),
    );
  };
}
export function makeModel(design: Design, material: T.Material) {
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
  );
  const bounds = new T.Box3().setFromObject(group, true);
  const root = new T.Group();
  group.position.sub(bounds.getCenter(new T.Vector3()));
  root.add(group);
  const size = bounds.getSize(new T.Vector3());
  root.scale.setScalar(1.64 / Math.max(size.x, size.y));
  root.updateMatrixWorld();
  return root;
}
