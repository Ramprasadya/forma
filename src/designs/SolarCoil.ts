import * as THREE from "three";

export const palette =
  "512500 ff9612 fff7be b55401 892000 ffc44a ffffff ffca00 7e3600".split(" ");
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
  for (let i = -5; i <= 5; i++)
    add(
      new THREE.TorusGeometry(
        1,
        0.095,
        Math.max(6, Math.round(32 * detail)),
        Math.round(128 * detail),
      ),
      0,
      i * 0.21,
      0,
      1.57 + i * 0.084,
      0,
      0,
    );
  group.rotation.z = -0.55;
}
