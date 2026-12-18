import { originalColors, finishes } from "../src/library/finishes.ts";
import { assemble } from "../src/library/assemble.ts";
import {
  readFileSync,
  readdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
const read = (path) => readFileSync(path, "utf8");
const dir = mkdtempSync("./.check-");
try {
  const files = readdirSync("src/designs")
    .filter((file) => file.endsWith(".ts"))
    .flatMap((file) => {
      const shape = read("src/designs/" + file);
      const base = originalColors(shape);
      return [base, ...finishes.map((f) => f.colors)].map((colors, i) => {
        const path = dir + "/" + i + file + "x";
        writeFileSync(
          path,
          assemble(
            file.slice(0, -3),
            read("src/library/model.ts"),
            read("src/library/Viewport.tsx"),
            shape.replace(base, colors),
          ),
        );
        return path;
      });
    });
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--noEmit",
      "--strict",
      "--jsx",
      "react-jsx",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--skipLibCheck",
      ...files,
    ],
    { stdio: "inherit" },
  );
  console.log(files.length + " standalone components passed");
} finally {
  rmSync(dir, { recursive: true });
}
