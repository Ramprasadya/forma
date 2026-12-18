import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "241755 3495dc 9ef5ff 22d3ee 273e94 a855f7 ffffff c4eaff 32209d".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  const strand = (t: number, side: number) =>
    new THREE.Vector3(
      0.52 * Math.cos(t * 12 + side),
      3.4 * (t - 0.5),
      0.52 * Math.sin(t * 12 + side),
    );
  for (const side of [0, Math.PI]) {
    const path = new THREE.CatmullRomCurve3(
      Array.from({ length: 81 }, (_, i) => strand(i / 80, side)),
    );
    add(
      new THREE.TubeGeometry(path, Math.round(200 * detail), 0.095, 16, false),
      0,
      0,
      0,
    );
  }
  for (let i = 0; i < 25; i++) {
    const path = new THREE.LineCurve3(
      strand(i / 24, 0),
      strand(i / 24, Math.PI),
    );
    add(new THREE.TubeGeometry(path, 12, 0.032, 10, false), 0, 0, 0);
  }
  group.rotation.z = -0.56;
}
