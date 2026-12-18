import * as THREE from "three";

export const palette =
  "29232a ffc7df ffffff d74e87 630735 ff81bc ffffff ffc2dd 922854".split(" ");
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
) {
  void group;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      y = 1 - (2 * (i + 0.5)) / 14,
      r = Math.sqrt(1 - y * y);
    const mesh = add(
      new THREE.SphereGeometry(1, 48, 40),
      0,
      0,
      0,
      0,
      0,
      0,
      0.24,
      0.24,
      1.45,
    );
    mesh.lookAt(r * Math.cos(a), y, r * Math.sin(a));
  }
}
