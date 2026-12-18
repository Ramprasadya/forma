import { assemble } from "../src/library/assemble.ts";
import { initial } from "../src/library/settings.ts";
import { originalColors } from "../src/library/finishes.ts";
import { stripTypeScriptTypes } from "node:module";
import {
  readFileSync,
  readdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
const read = (p) => readFileSync(p, "utf8");
const dir = mkdtempSync("./.check-");
try {
  const files = [];
  for (const file of readdirSync("src/designs")) {
    const id = file.slice(0, -3);
    const shape = read("src/designs/" + file);
    const sources = [
      shape,
      ...["settings", "model", "motion", "engine"].map((name) =>
        read("src/library/" + name + ".ts"),
      ),
    ];
    for (const format of ["React", "Next.js", "Vanilla", "React Three Fiber"]) {
      for (const js of [true, false]) {
        const code = assemble(
          id,
          js ? sources.map((s) => stripTypeScriptTypes(s)) : sources,
          initial(id, originalColors(shape)),
          format,
          js,
        );
        if (code.includes('from "./')) throw Error("Unresolved local module");
        const path = dir + "/" + files.length + (js ? ".js" : ".ts");
        writeFileSync(path, code);
        files.push(path);
      }
    }
  }
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--noEmit",
      "--strict",
      "--allowJs",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--skipLibCheck",
      ...files,
    ],
    { stdio: "inherit" },
  );
  console.log(files.length + " exports checked");
} finally {
  rmSync(dir, { recursive: true });
}
