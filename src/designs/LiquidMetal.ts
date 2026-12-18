import * as THREE from "three";

export const palette =
  "06133a 6a8cd8 f2ffff 7f8fac 151d38 b7dbff f8feff 83aafa 152443".split(" ");
export function build(
  group: THREE.Group,
  add: (
    geometry: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    rx?: number,
    ry?: number,
    rz?: number,
    sx?: number,
    sy?: number,
    sz?: number,
  ) => THREE.Mesh,
  detail = 1,
) {
  // Smoothly warp a closed surface. Nearby droplets follow the same silhouette.
  const shape = new THREE.SphereGeometry(
    1,
    Math.round(224 * detail),
    Math.round(144 * detail),
  );
  const p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const wave =
      Math.sin(4 * x + 1.5 * z) * Math.cos(3 * y - 2 * z) +
      0.55 * Math.sin(5 * y + 2 * x + z);
    const r = 1 + 0.265 * wave + 0.065 * Math.sin(6 * z + 4 * x * y);
    p.setXYZ(i, x * r + 0.13 * y * y, y * r, z * r);
  }
  shape.computeVertexNormals();
  add(shape, 0, 0, 0);
  for (const [x, y, z, r] of [
    [-0.96, 0.98, 0.36, 0.16],
    [0.98, 0.89, 0.15, 0.08],
    [1.19, -0.54, 0.28, 0.18],
    [-0.66, -1.08, 0.12, 0.095],
    [-1.06, 0.69, 0.48, 0.054],
    [0.84, -0.87, 0.64, 0.065],
  ]) {
    add(
      new THREE.SphereGeometry(
        r,
        Math.round(40 * detail),
        Math.round(24 * detail),
      ),
      x,
      y,
      z,
    );
  }
  group.rotation.z = 0.27;
}
