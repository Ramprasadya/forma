import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import { backgrounds } from "../src/backgrounds/registry.ts";
import { wrap } from "../src/backgrounds/export.ts";
const dir = mkdtempSync("./.bg-check-");
const read = (name) => readFileSync("src/backgrounds/" + name, "utf8");
try {
  const files = backgrounds.map(({ id, defaults }) => {
    const effect = read("effects/" + id + ".ts");
    const path = dir + "/" + id + ".tsx";
    const code = wrap(
      id,
      defaults,
      read("types.ts"),
      read(effect.includes("../shader") ? "shader.ts" : "canvas.ts"),
      effect,
      read("Surface.tsx"),
    );
    assert(!code.includes('from "./'));
    writeFileSync(path, code);
    return path;
  });
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--jsx",
      "react-jsx",
      "--strict",
      "--target",
      "es2022",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--skipLibCheck",
      ...files,
    ],
    { stdio: "inherit" },
  );
  for (const { id } of backgrounds) {
    const { default: Component } = await import("../" + dir + "/" + id + ".js");
    const html = renderToStaticMarkup(
      createElement(
        Component,
        { height: "520px", className: "hero" },
        createElement("button", null, "Subscribe"),
      ),
    );
    assert.match(html, /height:520px/);
    assert.match(html, /class="hero"/);
    assert.match(html, /<button>Subscribe<\/button>/);
  }
  console.log(
    files.length + " standalone backgrounds passed SSR and TypeScript checks",
  );
} finally {
  rmSync(dir, { recursive: true });
}
