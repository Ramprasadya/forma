import * as THREE from "three";
import type { Add } from "../library/model";
import { ParametricGeometry } from "three/examples/jsm/geometries/ParametricGeometry.js";
export const palette =
  "621704 f38a08 fff5ba f59e0b 7e3400 fde68a ffffff ffd76c 7b2e03".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  // Closed, half-twisted band with a rounded elliptical cross section.
  const band = new ParametricGeometry(
    (u, v, p) => {
      const a = u * 2 * Math.PI,
        b = v * 2 * Math.PI;
      const x = 0.45 * Math.cos(b),
        z = 0.059 * Math.sin(b);
      const r = 1 + x * Math.cos(a / 2) - z * Math.sin(a / 2);
      p.set(
        r * Math.cos(a),
        r * Math.sin(a),
        x * Math.sin(a / 2) + z * Math.cos(a / 2),
      );
    },
    Math.round(260 * detail),
    Math.round(64 * detail),
  );
  add(band, 0, 0, 0);
  group.rotation.set(0.8, 0.44, -0.5);
}
