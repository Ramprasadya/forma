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
  detail = 1,
) {
  // Curled petals overlap in three concentric whorls.
  for (let layer = 0; layer < 3; layer++) {
    const count = 13 - layer * 3,
      scale = 1 - layer * 0.265;
    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count + layer * 0.35;
      const petal = new THREE.SphereGeometry(
        1,
        Math.round(40 * detail),
        Math.round(28 * detail),
      );
      const p = petal.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j),
          y = p.getY(j),
          z = p.getZ(j);
        const reach = 0.78 + 0.83 * x;
        const curl = 0.34 * y * y + 0.18 * x * x + 0.25 * y + 0.14 * x * layer;
        p.setXYZ(j, reach, 0.39 * y + 0.19 * x * x, 0.16 * z + curl);
      }
      petal.computeVertexNormals();
      add(petal, 0, 0, layer * 0.29, 0, 0, angle, scale, scale, scale);
    }
  }
  add(
    new THREE.SphereGeometry(
      0.21,
      Math.round(48 * detail),
      Math.round(32 * detail),
    ),
    0,
    0,
    0.77,
  );
  group.rotation.set(0.47, -0.19, 0.18);
}
