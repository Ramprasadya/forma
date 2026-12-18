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
  detail = 1,
) {
  // Offset polished plates around a central spindle.
  for (let i = -3; i <= 3; i++) {
    const turn = i * 0.22;
    add(
      new RoundedBoxGeometry(2.25, 0.22, 2.25, Math.round(5 * detail), 0.105),
      0,
      i * 0.31,
      0,
      0,
      turn,
    );
    if (i < 3)
      add(
        new THREE.CylinderGeometry(0.55, 0.55, 0.1, 64),
        0,
        i * 0.31 + 0.155,
        0,
      );
  }
  for (const radius of [0.4, 0.47, 0.77]) {
    add(
      new THREE.TorusGeometry(
        radius,
        0.015,
        Math.max(6, Math.round(12 * detail)),
        Math.round(96 * detail),
      ),
      0,
      1.04,
      0,
      Math.PI / 2,
    );
  }
  add(
    new THREE.SphereGeometry(
      0.35,
      Math.round(64 * detail),
      Math.round(32 * detail),
    ),
    0,
    1.04,
    0,
    0,
    0,
    0,
    1,
    0.43,
    1,
  );
  group.rotation.set(0.49, 0.11, -0.13);
}
