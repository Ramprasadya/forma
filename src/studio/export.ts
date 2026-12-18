import type { SceneConfig } from "./config";

// Assemble only the selected renderers and deduplicate common runtime files.
export function buildHero(
  c: SceneConfig,
  format: string,
  scene: string,
  css: string,
  wrappers: Record<string, string>,
  objectCode?: string,
) {
  const standalone = format === "Standalone TSX",
    js = format === "React JSX",
    tailwind = format === "Tailwind";
  const ids = [...new Set(c.layers.map((l) => l.id))];
  const modules: string[] = [];
  if (standalone) {
    let first = true;
    const helpers = new Set<string>();
    for (const id of ids) {
      const src = wrappers[id];
      const effectStart = src.indexOf("export const renderer");
      const bodyStart = src.indexOf("const defaults:Options");
      const method = src.includes("export function shader(")
        ? "shader"
        : "paint";
      const helperStart = src.indexOf("export function " + method + "(");
      if (Math.min(effectStart, bodyStart, helperStart) < 0)
        throw Error("Unknown background source");
      if (first) modules.push(src.slice(0, helperStart));
      if (!helpers.has(method))
        modules.push(src.slice(helperStart, effectStart));
      helpers.add(method);
      first = false;
      modules.push(
        src
          .slice(effectStart, bodyStart)
          .replace("const renderer", "const " + id + "Renderer"),
      );
      modules.push(
        "function " +
          id +
          "(props:BackgroundProps){const defaults:Options=" +
          src.slice(
            bodyStart + "const defaults:Options = ".length,
            src.indexOf("export default function", bodyStart),
          ) +
          "return <Surface {...props} renderer={" +
          id +
          "Renderer} defaults={defaults}/>;}",
      );
    }
    if (objectCode)
      modules.push(objectCode.replace("export default function", "function"));
  }
  const names = [...ids, ...(c.model ? [c.model] : [])];
  const imports = new Set<string>();
  if (!standalone && names.length)
    imports.add(
      "import { " + names.join(", ") + ' } from "forma-3d-components";',
    );
  if (!js) imports.add('import type {CSSProperties,ReactNode} from "react";');
  const body = modules
    .map((m) =>
      m
        .replace(/^import [^;]+;/gm, (line) => {
          if (line.includes('from "react"')) return "";
          imports.add(line);
          return "";
        })
        .replace(/^"use client";/gm, ""),
    )
    .join("\n");
  if (standalone && names.length)
    imports.add('import {useEffect,useRef,createElement} from "react";');
  const shared = scene.split("// Shared composition")[1].trim();
  const rendered = shared
    .replace(/const c\s*=\s*config;?/, "")
    .replace(/ as CSSProperties/g, js ? "" : " as CSSProperties")
    .replace(
      /mixBlendMode:\s*c\.layers\[i\]\.blend/,
      js
        ? "mixBlendMode:c.layers[i].blend"
        : 'mixBlendMode:c.layers[i].blend as CSSProperties["mixBlendMode"]',
    )
    .replace(
      'className="fm-scene"',
      tailwind
        ? 'className="fm-scene relative isolate w-full overflow-hidden"'
        : 'className="fm-scene"',
    );
  const layers = c.layers.map(
    (l) =>
      "<" +
      l.id +
      " {..." +
      JSON.stringify({
        colors: l.colors,
        opacity: l.opacity,
        noise: l.noise,
        speed: l.speed,
        height: "100%",
      }) +
      '} key="' +
      l.id +
      "-" +
      c.layers.indexOf(l) +
      '" />',
  );
  return [
    '"use client";',
    ...imports,
    body,
    "const css = " + JSON.stringify(css) + ";",
    "const c = " +
      JSON.stringify(c, null, 2).replace(
        '"layers": []',
        js ? '"layers": []' : '"layers": [] as {blend:string}[]',
      ) +
      ";",
    "export default function AnimatedHero(){",
    "const paused=false;",
    "const layers" +
      (js ? "" : ":ReactNode[]") +
      "=[" +
      layers.join(",\n") +
      "];",
    "const model=" +
      (c.model
        ? "<" +
          c.model +
          " autoRotate={" +
          c.rotate +
          "} speed={" +
          c.speed +
          "} size={" +
          c.size +
          "} enableDrag={false} />"
        : "null") +
      ";",
    rendered,
  ].join("\n");
}
