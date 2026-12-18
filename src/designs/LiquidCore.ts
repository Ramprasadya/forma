import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "252556 8594ff fffafa c0c0c0 363875 818cf8 ffffff aebffd 272846".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  const sphere = new THREE.SphereGeometry(
    1,
    Math.round(192 * detail),
    Math.round(128 * detail),
  );
  const p = sphere.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    v.multiplyScalar(
      1 +
        0.09 * Math.sin(v.y * 5 + v.z * 3) * Math.cos(v.x * 4 - v.y) +
        0.05 * Math.cos(6 * v.z + v.x * 5),
    );
    p.setXYZ(i, v.x, v.y, v.z);
  }
  sphere.computeVertexNormals();
  add(sphere, 0, 0, 0);
  group.rotation.z = 0.3;
}
