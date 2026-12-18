import * as THREE from "three";

export const palette =
  "470524 ff2768 ffa1bf ff3775 a8004e ff77ab ffffff ff80bb a10339".split(" ");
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
  add(
    new THREE.TorusKnotGeometry(1, 0.21, 512, 64, 3, 5),
    0,
    0,
    0,
    0.4,
    0.2,
    0.65,
  );
}
