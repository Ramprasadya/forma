import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "251752 7034f5 e2d1ff 8b5cf6 7e147e ec4899 ffffff f991ff 3f125e".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  // Seeded logarithmic arms keep thumbnail and exported galaxy identical.
  let seed = 402;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const points = [];
  for (let i = 0; i < 12000 * detail; i++) {
    const r = Math.pow(rand(), 1.32);
    const a =
      ((i % 4) * Math.PI) / 2 +
      5 * Math.sqrt(r) +
      (rand() - 0.5) * (0.5 + 2 * rand() ** 4);
    const width = 0.065 * (1 - r * 0.55);
    points.push(
      Math.cos(a) * r + (rand() - 0.5) * width,
      Math.sin(a) * r + (rand() - 0.5) * width,
      (rand() - 0.5) * width,
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  add(geo, 0, 0, 0);
  group.rotation.set(0.67, 0.18, -0.26);
}
