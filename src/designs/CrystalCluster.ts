import * as THREE from "three";
import type { Add } from "../library/model";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
export const palette =
  "002954 63adfe ecfdff 67e8f9 468eee ffffff a6fffa 75b3ff 007098".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : i < 6 ? 0.43 : 0.83;
    const h = (2.5 - r * 1.55) * (0.91 + 0.09 * Math.cos(7 * i));
    const vertices = [new THREE.Vector3(0.06, h, 0)];
    for (let j = 0; j < 6; j++) {
      const angle = (Math.PI * j) / 3 + i;
      const x = 0.27 * Math.cos(angle),
        z = 0.27 * Math.sin(angle);
      vertices.push(
        new THREE.Vector3(x, -0.07, z),
        new THREE.Vector3(x, h - 0.34 + 0.06 * Math.cos(j * 3), z),
      );
    }
    const m = add(
      new ConvexGeometry(vertices),
      r * Math.cos(a),
      0,
      r * Math.sin(a),
    );
    m.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(r * Math.cos(a), 1, r * Math.sin(a)).normalize(),
    );
  }
  group.rotation.set(0.26, 0.2, -0.09);
  void detail;
}
