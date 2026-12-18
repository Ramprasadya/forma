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
    const { default: Component, renderer } = await import(
      "../" + dir + "/" + id + ".js"
    );
    assert.equal(renderer({ getContext: () => null }), null);
    const mock = new Proxy(
      {},
      {
        get:
          (_, name) =>
          (...args) => {
            for (const arg of args)
              if (typeof arg === "number")
                assert(Number.isFinite(arg), id + " " + String(name));
            return { addColorStop() {} };
          },
      },
    );
    const effect = renderer({
      getContext: (type) => (type === "2d" ? mock : null),
    });
    if (effect)
      for (const w of [320, 1440])
        effect.draw({
          w,
          h: 600,
          t: 2.4,
          x: 0.5,
          y: 0.35,
          power: 1.2,
          scroll: 1,
          options: backgrounds.find((item) => item.id === id).defaults,
        });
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
