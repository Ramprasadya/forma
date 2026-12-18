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
entries.push(
  ["WarpSpeed", "Space Particles Interactive", "5c73fc e6f8ff 9b70ff"],
  ["FloatingGeometry", "Geometric Interactive", "9c75ff 42e3d0 6e8bff"],
  ["DotMatrix", "Minimal Geometric Interactive", "baff65 5eedbe 3994ff"],
  ["GalaxySpiral", "Space Particles Interactive", "9466ff ff92cd 6c94ff"],
  ["LightBeams", "Shaders Minimal", "7ce5ff 9573ff 1a3584"],
  ["TopographicLines", "Minimal Waves Interactive", "215654 18daac b6ef74"],
  ["NeuralNetwork", "Particles Geometric Interactive", "5989fc 50ffcf bc73ff"],
  ["BlackHole", "Space Shaders Interactive", "ff7d35 ffd58b 814bfb"],
  ["MeshGradient", "Minimal Shaders", "ff5c96 512acc 41bdfa"],
);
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
