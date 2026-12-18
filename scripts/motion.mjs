import { readdirSync } from "node:fs";
import assert from "node:assert/strict";
import * as T from "three";
import { makeModel } from "../src/library/model.ts";
import { animator } from "../src/library/motion.ts";
import { initial, motions } from "../src/library/settings.ts";
for (const file of readdirSync("src/designs")) {
  const id = file.slice(0, -3),
    design = await import("../src/designs/" + file);
  const root = makeModel(design, new T.MeshBasicMaterial(), false, 0.5);
  root.userData.unit = root.scale.x;
  const run = animator(root, id),
    o = initial(id, design.palette.join(" "));
  const first = root.children[0].children[0];
  const idle = new T.Vector3(),
    hover = new T.Vector3(0.34, 0.1, 1);
  if (id === "GravitySphere") {
    const radius = first.position.length();
    for (let frame = 0; frame < 90; frame++) run(o, 0, hover, 0);
    assert(first.position.length() > radius * 1.2);
    for (let frame = 0; frame < 120; frame++) run(o, 0, idle, 0);
    assert(Math.abs(first.position.length() - radius) < 0.001);
  }
  if (id === "GlassMorph") {
    for (const shape of [0, 1, 2]) {
      root.userData.shape = shape;
      for (let frame = 0; frame < 90; frame++) run(o, 0, idle, 0);
      const [sphere, cube] = first.morphTargetInfluences;
      assert(Math.abs(sphere - Number(shape === 0)) < 0.001);
      assert(Math.abs(cube - Number(shape === 1)) < 0.001);
    }
    delete root.userData.shape;
  }
  if (id === "ParticleGalaxy")
    assert(first.geometry.attributes.position.count === 6000);
  if (id === "DNAHelix") {
    run(o, 0, idle, 1);
    assert(first.scale.y > 1);
  }
  for (const animation of motions) {
    for (const t of [0, 1.3, 4.8]) {
      run({ ...o, animation }, t, new T.Vector3(0.45, 0.1, 1), 0.5);
      root.updateMatrixWorld();
      root.traverse((m) =>
        assert(
          m.matrixWorld.elements.every(Number.isFinite),
          id + " " + animation,
        ),
      );
    }
  }
}
console.log("All design transforms are finite");
