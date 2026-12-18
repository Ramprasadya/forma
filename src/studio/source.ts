import scene from "./Scene.tsx?raw";
import css from "./scene.css?raw";
import { buildHero } from "./export";
import { source } from "../backgrounds/source";
import { backgrounds } from "../backgrounds/registry";
import { modelOptions, type SceneConfig } from "./config";
export function generate(c: SceneConfig, format: string) {
  const bundled = format === "Standalone TSX";
  const wrappers: Record<string, string> = {};
  if (bundled)
    for (const { id } of c.layers) {
      wrappers[id] = source(id, backgrounds.find((b) => b.id === id)!.defaults);
    }
  return buildHero(
    c,
    format,
    scene,
    css,
    wrappers,
    bundled ? modelOptions(c)?.item.code() : undefined,
  );
}
