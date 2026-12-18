import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const palette =
  "001546 296aff bdeeff 314acf 0c1b77 337bff ffffff 57faff 001540".split(" ");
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
  for (let i = 0; i < 27; i++)
    add(
      new RoundedBoxGeometry(0.94, 0.94, 0.94, 4, 0.18),
      (i % 3) - 1,
      (Math.floor(i / 3) % 3) - 1,
      Math.floor(i / 9) - 1,
    );
  group.rotation.set(0.51, 0.72, 0.04);
}
