import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "22207a 533dff cfd9ff 6366f1 2443ce 06b6d4 e5faff 7e70ff 20118e".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  for (let i = 0; i < 22; i++) {
    const size = Math.exp(-0.142 * i);
    add(
      new THREE.TorusGeometry(1, 0.017, Math.round(12 * detail), 6),
      0,
      0,
      -i * 0.08,
      0,
      0,
      i * 0.096,
      size,
      size,
      size,
    );
  }
  group.rotation.z = 0.31;
}
