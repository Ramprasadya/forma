import { backgrounds } from "../backgrounds/registry";
import { catalog } from "../library/catalog";
export const presets = [
  "Float",
  "Breathe",
  "Pulse",
  "Magnetic",
  "Elastic",
  "Orbit",
  "Explode",
  "Morph",
  "Glitch",
  "Ripple",
  "Dissolve",
  "Scatter",
];
export const blends = [
  "normal",
  "screen",
  "overlay",
  "multiply",
  "lighten",
  "difference",
] as const;
export const cursors = ["None", "Spotlight", "Magnetic", "Trail"];
export const buttons = ["Solid", "Outline", "Pill", "Glow"];
export function layer(id: string) {
  const item = backgrounds.find((b) => b.id === id) ?? backgrounds[0];
  return {
    id: item.id,
    colors: item.defaults.colors,
    speed: 1,
    opacity: 1,
    blend: "normal" as (typeof blends)[number],
    noise: 0.08,
  };
}
export function initialScene(hero: boolean) {
  return {
    layers: [
      layer("AuroraFlow"),
      { ...layer("ParticleNetwork"), blend: "screen" as const, opacity: 0.48 },
    ],
    model: hero ? "PrismKnot" : "",
    size: 1,
    rotate: true,
    accent: "#bcfa69",
    color: "#ffffff",
    preset: "Float",
    speed: 1,
    heading: hero ? "Make the web move." : "",
    description: hero
      ? "Bring your next idea to life with interactive design."
      : "",
    cta: hero ? "Get started" : "",
    href: "#start",
    align: "left",
    button: "Pill",
    cursor: "Spotlight",
    height: 560,
  };
}
export type SceneConfig = ReturnType<typeof initialScene>;
export type Layer = ReturnType<typeof layer>;
export function modelOptions(config: SceneConfig) {
  const item = catalog.find((i) => i.id === config.model);
  if (!item) return null;
  return {
    item,
    options: {
      ...item.defaults,
      autoRotate: config.rotate,
      size: config.size,
      speed: config.speed,
      enableDrag: false,
    },
  };
}
export function restore(text: string, hero: boolean) {
  const base = initialScene(hero);
  try {
    const raw = JSON.parse(text);
    const str = (key: keyof SceneConfig) =>
      typeof raw[key] === "string" ? raw[key].slice(0, 500) : String(base[key]);
    const color = (v: string, d: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
    const num = (v: number, min: number, max: number, d: number) =>
      Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
    const choice = (k: keyof SceneConfig, opts: readonly string[]) =>
      opts.includes(str(k)) ? str(k) : String(base[k]);
    const href = str("href");
    return {
      ...base,
      heading: str("heading"),
      description: str("description"),
      cta: str("cta"),
      href: /^(https?:\/\/|#|\/|mailto:)/i.test(href) ? href : "#",
      align: choice("align", ["left", "center", "right"]),
      button: choice("button", buttons),
      preset: choice("preset", presets),
      cursor: choice("cursor", cursors),
      model: choice("model", ["", ...catalog.map((i) => i.id)]),
      accent: color(str("accent"), base.accent),
      color: color(str("color"), base.color),
      size: num(raw.size, 0.3, 1.5, 1),
      height: num(raw.height, 280, 960, 560),
      speed: num(raw.speed, 0.1, 3, 1),
      rotate: raw.rotate !== false,
      layers: raw.layers.slice(0, 5).map((v: Layer) => {
        const l = layer(v.id);
        return {
          ...l,
          colors: l.colors.map((c, i) => color(v.colors[i], c)),
          blend: blends.includes(v.blend) ? v.blend : "normal",
          speed: num(v.speed, 0, 3, 1),
          opacity: num(v.opacity, 0, 1, 1),
          noise: num(v.noise, 0, 1, 0.08),
        };
      }) as Layer[],
    };
  } catch {
    return base;
  }
}
