import * as THREE from "three";
import type { Add } from "../library/model";

export const palette =
  "1f387a 6ee7ff ffffff a5f3fc 4277ba e0e7ff ffffff bfffff 3d488a".split(" ");
export function build(group: THREE.Group, add: Add, detail = 1) {
  // Each target shares the torus UV grid and index buffer.
  const geo = new THREE.TorusGeometry(
    0.68,
    0.32,
    Math.round(88 * detail),
    Math.round(144 * detail),
  );
  const { uv, position, normal } = geo.attributes;
  const sphere = position.clone(),
    cube = position.clone(),
    sphereN = normal.clone(),
    cubeN = normal.clone();
  for (let i = 0; i < uv.count; i++) {
    const a = uv.getX(i) * 2 * Math.PI,
      b = (uv.getY(i) - 0.5) * Math.PI;
    const x = Math.cos(a) * Math.cos(b),
      y = Math.sin(a) * Math.cos(b),
      z = Math.sin(b);
    sphere.setXYZ(i, x, y, z);
    sphereN.setXYZ(i, x, y, z);
    const k = 0.76 / Math.pow(x ** 10 + y ** 10 + z ** 10, 0.1);
    cube.setXYZ(i, x * k, y * k, z * k);
    const n = new THREE.Vector3(x ** 9, y ** 9, z ** 9).normalize();
    cubeN.setXYZ(i, n.x, n.y, n.z);
  }
  geo.morphAttributes.position = [sphere, cube];
  geo.morphAttributes.normal = [sphereN, cubeN];
  add(geo, 0, 0, 0);
  group.rotation.set(0.52, 0.33, -0.36);
}
