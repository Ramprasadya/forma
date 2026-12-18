import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "283e61 91a2b7 ffffff ffffff 65728c 94a3b8 ffffff eaf2ff 33496e".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  // Fibonacci distribution keeps the poles as dense as the equator.
  const count = 233;
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count,
      r = Math.sqrt(1 - y * y),
      a = i * Math.PI * (3 - Math.sqrt(5));
    const radius = 0.082 + 0.023 * Math.sin(i * 1.76);
    add(
      new THREE.SphereGeometry(
        1,
        Math.round(18 * detail),
        Math.round(14 * detail),
      ),
      r * Math.cos(a),
      y,
      r * Math.sin(a),
      0,
      0,
      0,
      radius,
      radius,
      radius,
    );
  }
  group.rotation.z = 0.18;
}
