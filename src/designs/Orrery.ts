import * as THREE from "three";

export const palette =
  "452407 b66612 fff7bf f1b04a 874204 f6bb5f fffdeb ffd78c 693313".split(" ");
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
  // Nested astronomy rings with a graduated equator.
  for (let i = 0; i < 4; i++) {
    const r = 1.35 - i * 0.22;
    const axis = new THREE.Euler(0.22 + i * 0.63, 0.35 + i * 0.53, i * 0.37);
    for (const edge of [-1, 1]) {
      const ring = add(
        new THREE.TorusGeometry(
          r + edge * 0.035,
          0.022,
          Math.max(6, Math.round(12 * detail)),
          Math.round(180 * detail),
        ),
        0,
        0,
        0,
      );
      ring.rotation.copy(axis);
    }
    for (let j = 0; j < 48; j++) {
      const angle = (j * Math.PI) / 24;
      const pos = new THREE.Vector3(
        r * Math.cos(angle),
        r * Math.sin(angle),
        0,
      ).applyEuler(axis);
      const marker = add(
        new THREE.BoxGeometry(0.087, j % 4 === 0 ? 0.035 : 0.011, 0.024),
        pos.x,
        pos.y,
        pos.z,
      );
      marker.rotation.copy(axis);
      marker.rotateZ(angle);
    }
    const satellite = new THREE.Vector3(r, 0, 0)
      .applyAxisAngle(new THREE.Vector3(0, 0, 1), 2.1 * i + 0.55)
      .applyEuler(axis);
    add(
      new THREE.SphereGeometry(
        0.115,
        Math.round(32 * detail),
        Math.round(20 * detail),
      ),
      satellite.x,
      satellite.y,
      satellite.z,
    );
  }
  add(
    new THREE.SphereGeometry(
      0.45,
      Math.round(80 * detail),
      Math.round(48 * detail),
    ),
    0,
    0,
    0,
  );
  for (let i = -1; i <= 1; i++)
    add(
      new THREE.TorusGeometry(
        0.526,
        0.012,
        Math.max(6, Math.round(12 * detail)),
        Math.round(128 * detail),
      ),
      0,
      0,
      0,
      1.2 + i * 0.14,
      0,
      0,
    );
  group.rotation.z = -0.42;
}
