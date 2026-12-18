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
    .map((file) => {
      const path = dir + "/" + file + "x";
      writeFileSync(
        path,
        assemble(
          file.slice(0, -3),
          read("src/library/model.ts"),
          read("src/library/Viewport.tsx"),
          read("src/designs/" + file),
        ),
      );
      return path;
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
