import * as THREE from "three";

export const palette =
  "211546 8353ff ffb3ee 795cff 36299b 88eaff fffbff 3867f3 261366".split(" ");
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
  void group;
  add(
    new THREE.TorusKnotGeometry(
      1,
      0.405,
      Math.max(6, Math.round(320 * detail)),
      Math.round(80 * detail),
    ),
    0,
    0,
    0,
    0.25,
    -0.32,
    0.48,
  );
}
