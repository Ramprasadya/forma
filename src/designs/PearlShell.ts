import * as THREE from "three";

export const palette =
  "693448 ffaa87 fff4ce f6b28e e48d83 ffd6a8 fffbf2 fff1d3 9a5375".split(" ");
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
  // Grow a ribbed shell along a logarithmic spiral.
  const segments = Math.round(640 * detail),
    sides = 72;
  const points = [],
    faces = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments,
      a = (t - 1) * Math.PI * 5.5;
    const radius = Math.exp(a * 0.185);
    for (let j = 0; j < sides; j++) {
      const b = (j * Math.PI * 2) / sides;
      const ridge = Math.pow(
        0.5 + 0.5 * Math.cos(2 * Math.PI * t * 106 + 3 * Math.sin(b)),
        3,
      );
      const tube =
        radius * (0.548 + 0.035 * ridge) * Math.min(1, Math.sqrt((1 - t) * 26));
      const reach = radius + tube * Math.cos(b);
      points.push(
        reach * Math.cos(a),
        reach * Math.sin(a),
        tube * Math.sin(b) * 1.45,
      );
      if (i < segments) {
        const k = i * sides + j,
          l = i * sides + ((j + 1) % sides);
        faces.push(k, k + sides, l, l, k + sides, l + sides);
      }
    }
  }
  const shell = new THREE.BufferGeometry();
  shell.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  shell.setIndex(faces);
  shell.computeVertexNormals();
  add(shell, 0, 0, 0);
  group.rotation.set(-0.44, 0.38, 0.6);
}
