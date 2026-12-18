import type { Options } from "./types";
export const filters = [
  "All",
  "Particles",
  "Waves",
  "Shaders",
  "Geometric",
  "Space",
  "Minimal",
  "Interactive",
];
const entries = [
  ["AuroraFlow", "Shaders Waves Interactive", "57ffc7 13aced 7950fb"],
  ["ParticleNetwork", "Particles Interactive", "99f6e4 22d3ee 6187fa"],
  ["SilkFabric", "Shaders Waves", "140c34 9054fd e8bcff"],
  ["OceanWaves", "Particles Waves Interactive", "3c5aff 00dbea 96f8ff"],
  ["LiquidGradient", "Shaders Interactive", "24116c f44080 7733eb"],
  ["DigitalGrid", "Geometric Interactive", "39ffb1 68ffbe 178c70"],
];
export const backgrounds = entries.map(([id, tags, colors]) => {
  const defaults: Options = {
    colors: colors.split(" ").map((c) => "#" + c),
    speed: 1,
    count: 100,
    interactive: true,
    intensity: 1,
    opacity: 1,
    blur: 0,
    noise: 0.12,
    direction: "Horizontal",
    quality: "Auto",
    overlay: "Transparent",
    height: "100svh",
    mobile: true,
    pixelRatio: 2,
  };
  return {
    id,
    name: id.replace(/([a-z])([A-Z])/g, "$1 $2"),
    tags: tags.split(" "),
    defaults,
  };
});
export type Backdrop = (typeof backgrounds)[number];
