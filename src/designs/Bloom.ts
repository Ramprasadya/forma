import * as THREE from "three";

export const palette =
  "512494 9964fc b38aff d4b4ff b991ff dbbfff f9edff ad76ff 642ac9".split(" ");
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
) {
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    add(
      new THREE.SphereGeometry(1, 64, 48),
      Math.cos(a) * 0.8,
      Math.sin(a) * 0.8,
      0,
      0.2,
      0,
      a,
      0.82,
      0.35,
      0.45,
    );
  }
  group.rotation.set(0.42, -0.24, 0.3);
}
