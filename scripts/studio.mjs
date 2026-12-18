import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { buildHero } from "../src/studio/export.ts";
import { wrap } from "../src/backgrounds/export.ts";
import { backgrounds } from "../src/backgrounds/registry.ts";
import { assemble } from "../src/library/assemble.ts";
import { initial } from "../src/library/settings.ts";
import { originalColors } from "../src/library/finishes.ts";
const read = (p) => readFileSync("src/" + p, "utf8");
const area = mkdtempSync("./.studio-");
try {
  const wrappers = {};
  for (const { id, defaults } of backgrounds) {
    const effect = read("backgrounds/effects/" + id + ".ts");
    wrappers[id] = wrap(
      id,
      defaults,
      read("backgrounds/types.ts"),
      read(
        effect.includes("../shader")
          ? "backgrounds/shader.ts"
          : "backgrounds/canvas.ts",
      ),
      effect,
      read("backgrounds/Surface.tsx"),
    );
  }
  const paths = [];
  for (const [i, model] of [
    "PrismKnot",
    "GlassMorph",
    "",
    "DNAHelix",
    "",
  ].entries()) {
    const obj = model ? read("designs/" + model + ".ts") : "";
    const shape = model
      ? assemble(
          model,
          [
            obj,
            ...["settings", "model", "motion", "engine"].map((k) =>
              read("library/" + k + ".ts"),
            ),
          ],
          initial(model, originalColors(obj)),
        )
      : undefined;
    const layers = backgrounds
      .slice(i * 3, i * 3 + 3)
      .map((b) => ({ ...b.defaults, id: b.id, blend: "screen" }));
    const config = {
      layers,
      model,
      accent: "#fff",
      color: "#000",
      height: 500,
      speed: 1,
      size: 1,
      rotate: true,
      cursor: "Trail",
      align: "left",
      preset: "Pulse",
      heading: "Sample {test}",
      description: "Hi",
      button: "Pill",
      cta: "Go",
      href: "#",
    };
    const file = area + "/test" + i + ".tsx";
    paths.push(file);
    writeFileSync(
      file,
      buildHero(
        config,
        "Standalone TSX",
        read("studio/Scene.tsx"),
        read("studio/scene.css"),
        wrappers,
        shape,
      ),
    );
  }
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--noEmit",
      "--strict",
      "--jsx",
      "react-jsx",
      "--target",
      "es2022",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--skipLibCheck",
      ...paths,
    ],
    { stdio: "inherit" },
  );
  console.log("Standalone compositions compiled across all backgrounds");
} finally {
  rmSync(area, { recursive: true });
}
