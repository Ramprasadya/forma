import { originalColors } from "./finishes";
import { assemble, type Format } from "./assemble";
import { initial, signatures, type Settings } from "./settings";
const typed = import.meta.glob<string>(
  [
    "../designs/*.ts",
    "./model.ts",
    "./settings.ts",
    "./engine.ts",
    "./motion.ts",
  ],
  { query: "?raw", import: "default", eager: true },
);
const plain = import.meta.glob<string>(
  [
    "../designs/*.ts",
    "./model.ts",
    "./settings.ts",
    "./engine.ts",
    "./motion.ts",
  ],
  { query: "?portable", import: "default", eager: true },
);
const hints: Record<string, string> = {
  LiquidCore: "Move across the surface to create ripples.",
  GravitySphere:
    "Hover to scatter the globe. Move away to bring it back together.",
  GlassMorph:
    "Click to step through sphere, cube and torus. Double-click to resume cycling.",
  DNAHelix: "Drag vertically to stretch and unwind both strands.",
  CrystalCluster: "Hover to expand the crystals.",
  ParticleGalaxy: "Move through the arms to attract stars.",
  MobiusRibbon: "Sweep horizontally to twist the band.",
  DigitalTerrain: "Move over the grid to raise the terrain.",
  InfinityTunnel: "Move the pointer to steer through the frames.",
  MagneticField: "Move across the field to bend its lines.",
};
const entries = [
  ["LiquidCore", "Liquid", "Liquid chrome"],
  ["GravitySphere", "Physics", "Ceramic"],
  ["GlassMorph", "Glass", "Frosted glass"],
  ["DNAHelix", "Mathematical", "Iridescent glass"],
  ["CrystalCluster", "Glass", "Crystal"],
  ["MobiusRibbon", "Mathematical", "Brushed metal"],
  ["LiquidMetal", "Organic", "Mercury"],
  ["PearlShell", "Organic", "Pearl"],
  ["Orrery", "Wireframe", "Brass"],
  ["ParticleGalaxy", "Particles", "Emissive"],
  ["DigitalTerrain", "Procedural", "Neon wireframe"],
  ["InfinityTunnel", "Backgrounds", "Neon glass"],
  ["MagneticField", "Futuristic", "Luminous"],
  ["PrismKnot", "Abstract", "Iridescent"],
  ["FluxRing", "Geometric", "Ribbed"],
  ["GlassStack", "Geometric", "Glossy"],
  ["Bloom", "Organic", "Satin"],
  ["WireOrbit", "Wireframe", "Electric"],
  ["ChromeBurst", "Organic", "Chrome"],
  ["SolarCoil", "Wireframe", "Gold"],
  ["IceCube", "Geometric", "Chrome"],
  ["Ribbon", "Abstract", "Glossy"],
];
export const catalog = entries.map(([id, category, finish]) => {
  const path = "../designs/" + id + ".ts";
  const colors = originalColors(typed[path]);
  const defaults = initial(id, colors);
  return {
    id,
    category,
    finish,
    colors,
    defaults,
    signature: signatures[id],
    hint: hints[id],
    name:
      id === "DNAHelix"
        ? "DNA Helix"
        : id === "MobiusRibbon"
          ? "M?bius Ribbon"
          : id.replace(/([a-z])([A-Z])/g, "$1 $2"),
    image: import.meta.env.BASE_URL + "previews/" + id + ".png",
    code: (
      options: Settings = defaults,
      format: Format = "React",
      js = false,
    ) => {
      const source = js ? plain : typed;
      return assemble(
        id,
        [path, "./settings.ts", "./model.ts", "./motion.ts", "./engine.ts"].map(
          (file) => source[file],
        ),
        options,
        format,
        js,
      );
    },
  };
});
export type Entry = (typeof catalog)[number];
export const categories = [
  "All designs",
  ...new Set(catalog.map((i) => i.category)),
];
