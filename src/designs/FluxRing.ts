import * as THREE from "three";

export const palette =
  "451000 f44204 ff7011 ff9a28 ffa039 ffb03e ffeac1 ff7515 c63100".split(" ");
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
  for (let i = 0; i < 68; i++) {
    const a = (i * Math.PI) / 34;
    add(
      new THREE.SphereGeometry(
        1,
        Math.round(48 * detail),
        Math.round(32 * detail),
      ),
      Math.cos(a),
      Math.sin(a),
      0,
      0,
      0,
      a,
      0.48,
      0.087,
      0.48,
    );
  }
  group.rotation.set(0.62, 0.52, -0.35);
}
