import type { Options } from "./types";
import { wrap } from "./export";
import types from "./types.ts?raw";
import surface from "./Surface.tsx?raw";
import shader from "./shader.ts?raw";
import canvas from "./canvas.ts?raw";
const files = import.meta.glob<string>("./effects/*.ts", {
  eager: true,
  query: "?raw",
  import: "default",
});
export function source(id: string, options: Options) {
  const effect = files["./effects/" + id + ".ts"];
  return wrap(
    id,
    options,
    types,
    effect.includes("../shader") ? shader : canvas,
    effect,
    surface,
  );
}
