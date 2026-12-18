import { backgrounds } from "../src/backgrounds/registry.ts";
import { wrap } from "../src/backgrounds/export.ts";
import { assemble } from "../src/library/assemble.ts";
import { initial } from "../src/library/settings.ts";
import { originalColors } from "../src/library/finishes.ts";
import {
  readFileSync,
  readdirSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
const read = (path) => readFileSync(path, "utf8");
const temp = mkdtempSync("./.library-");
const output = "dist-library";
mkdirSync(output, { recursive: true });
try {
  const index = [];
  for (const file of readdirSync("src/designs").filter((f) =>
    f.endsWith(".ts"),
  )) {
    const id = file.slice(0, -3),
      shape = read("src/designs/" + file);
    const source = assemble(
      id,
      [
        shape,
        ...["settings", "model", "motion", "engine"].map((name) =>
          read("src/library/" + name + ".ts"),
        ),
      ],
      initial(id, originalColors(shape)),
    );
    writeFileSync(temp + "/" + file, source);
    index.push("export {default as " + id + '} from "./' + id + '.js";');
  }
  const bg = (name) => read("src/backgrounds/" + name);
  for (const { id, defaults } of backgrounds) {
    const effect = bg("effects/" + id + ".ts");
    const code = wrap(
      id,
      defaults,
      bg("types.ts"),
      bg(effect.includes("../shader") ? "shader.ts" : "canvas.ts"),
      effect,
      bg("Surface.tsx"),
    );
    writeFileSync(temp + "/" + id + ".tsx", code);
    index.push("export {default as " + id + '} from "./' + id + '.js";');
  }
  for (const file of readdirSync("src/effects").filter((f) =>
    f.endsWith(".tsx"),
  )) {
    const id = file.slice(0, -4);
    writeFileSync(temp + "/" + file, read("src/effects/" + file));
    index.push("export {default as " + id + '} from "./' + id + '.js";');
  }
  mkdirSync(output + "/components", { recursive: true });
  for (const file of readdirSync(temp)) {
    writeFileSync(
      output + "/components/" + file.replace(/\.ts$/, ".tsx"),
      read(temp + "/" + file),
    );
  }
  writeFileSync(output + "/forma.mjs", read("scripts/forma.mjs"), {
    mode: 0o755,
  });
  writeFileSync(temp + "/index.ts", '"use client";\n' + index.join("\n"));
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--jsx",
      "react-jsx",
      "--declaration",
      "--strict",
      "--target",
      "es2022",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--skipLibCheck",
      "--outDir",
      output,
      temp + "/index.ts",
    ],
    { stdio: "inherit" },
  );
  writeFileSync(
    output + "/package.json",
    JSON.stringify({
      name: "forma-3d-components",
      version: "0.3.0",
      bin: { forma: "./forma.mjs" },
      type: "module",
      sideEffects: false,
      main: "./index.js",
      types: "./index.d.ts",
      peerDependencies: { react: ">=18", three: "^0.187.0" },
    }),
  );
  const exported = await import("../dist-library/index.js");
  if (Object.keys(exported).length !== index.length)
    throw Error("Missing exports");
  console.log(index.length + " components ready for npm pack");
} finally {
  rmSync(temp, { recursive: true });
}
