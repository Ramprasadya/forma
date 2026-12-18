import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "11220e 22c55e ebff91 bef264 347f27 22c55e f0ffb8 63df77 14512c".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  const land = new THREE.PlaneGeometry(
    3,
    2.65,
    Math.round(64 * detail),
    Math.round(52 * detail),
  );
  const p = land.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setZ(
      i,
      0.22 * Math.sin(4 * x - 2 * y) * Math.cos(3 * y) +
        0.13 * Math.cos(4 * x + 4 * y),
    );
  }
  land.computeVertexNormals();
  add(land, 0, 0, 0);
  group.rotation.set(-1.01, 0.16, -0.17);
}
