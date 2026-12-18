import type { Options } from "./types";
export function wrap(
  id: string,
  options: Options,
  types: string,
  helper: string,
  effect: string,
  surface: string,
) {
  const strip = (s: string) =>
    s
      .trim()
      .replace(/^import [^;\x22\x27]*?from\s*["']\.[^"']+["'];?/gm, "")
      .replace(/^["']use client["'];/m, "")
      .trim();
  return [
    '"use client";',
    strip(surface),
    strip(types),
    strip(helper),
    strip(effect),
    "const defaults:Options = " + JSON.stringify(options, null, 2) + ";",
    `export default function ${id}(props:BackgroundProps){
 return <Surface {...props} defaults={defaults} renderer={renderer}/>
}`,
  ].join("\n\n");
}
