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
  detail = 1,
) {
  // Rotate the middle slice and bevel the edges of each individual block.
  for (let layer = -1; layer <= 1; layer++) {
    const turn = layer === 0 ? 0.47 : 0;
    for (let row = -1; row <= 1; row++)
      for (let col = -1; col <= 1; col++) {
        const x = col * Math.cos(turn) + row * Math.sin(turn);
        const z = row * Math.cos(turn) - col * Math.sin(turn);
        add(
          new RoundedBoxGeometry(
            0.94,
            0.94,
            0.94,
            Math.round(4 * detail),
            0.21,
          ),
          x,
          layer,
          z,
          0,
          turn,
        );
      }
  }
  group.rotation.set(0.48, 0.65, 0.18);
}
