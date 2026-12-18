import * as THREE from "three";

export const palette =
  "053681 167aff 5eeaff 68bbff 468aff 6edfff e6ffff 519bff 233dff".split(" ");
export function build(
  group: THREE.Group,
  add: (
    geometry: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    rx?: number,
    ry?: number,
    rz?: number,
    sx?: number,
    sy?: number,
    sz?: number,
  ) => THREE.Mesh,
  detail = 1,
) {
  void group;
  for (let i = 0; i < 40; i++)
    add(
      new THREE.TorusGeometry(
        1,
        0.012,
        Math.max(6, Math.round(8 * detail)),
        Math.round(128 * detail),
      ),
      0,
      0,
      0,
      i * 0.0785,
      0.6,
      i * 0.157,
    );
}
