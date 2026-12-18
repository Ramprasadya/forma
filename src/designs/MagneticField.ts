import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "562692 f42fa8 fff5ff f472b6 9222bc a78bfa fff4ff fe97ce 7833b1".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  for (let i = 0; i < 32; i++) {
    const angle = (i * Math.PI) / 16;
    const path = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 0.43, 0),
      new THREE.Vector3(1.52, 1.84, 0),
      new THREE.Vector3(1.52, -1.84, 0),
      new THREE.Vector3(0, -0.43, 0),
    );
    add(
      new THREE.TubeGeometry(path, Math.round(120 * detail), 0.009, 8, false),
      0,
      0,
      0,
      0,
      angle,
      0,
    );
  }
  for (const y of [-0.43, 0.43])
    add(new THREE.SphereGeometry(0.115, 32, 20), 0, y, 0);
  group.rotation.set(0.35, 0.52, 0.62);
}
