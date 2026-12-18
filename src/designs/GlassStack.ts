import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const palette =
  "003832 00be9a 84ffe1 0a706b 002828 08ac95 dfffff 5cfbde 035354".split(" ");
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
  for (let i = -1; i <= 1; i++)
    add(new RoundedBoxGeometry(2.4, 0.31, 2.4, 6, 0.15), 0, i * 0.66, 0);
  group.rotation.set(0.45, 0.68, 0);
}
