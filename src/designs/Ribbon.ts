import * as THREE from "three";

export const palette =
  "470524 ff2768 ffa1bf ff3775 a8004e ff77ab ffffff ff80bb a10339".split(" ");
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
  // A braided bundle following a trefoil centerline.
  class Strand extends THREE.Curve<THREE.Vector3> {
    phase: number;
    constructor(phase: number) {
      super();
      this.phase = phase;
    }
    override getPoint(t: number) {
      const a = t * Math.PI * 2,
        b = 3 * a;
      const twist = this.phase + 5 * a;
      const radius = 1.2 + 0.47 * Math.cos(b) + 0.22 * Math.cos(twist);
      return new THREE.Vector3(
        radius * Math.cos(2 * a),
        radius * Math.sin(2 * a),
        0.61 * Math.sin(b) + 0.22 * Math.sin(twist),
      );
    }
  }
  for (let i = 0; i < 7; i++) {
    add(
      new THREE.TubeGeometry(
        new Strand((i * Math.PI * 2) / 7),
        Math.round(360 * detail),
        0.083,
        16,
        true,
      ),
      0,
      0,
      0,
    );
  }
  group.rotation.set(0.31, -0.32, 0.54);
}
