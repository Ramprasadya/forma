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
